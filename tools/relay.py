#!/usr/bin/env python3
"""Publish a fixed station catalog from native SeedLink v3 to an Apache-served JSON file.

No HTTP parameters, no proxy, and no server-side audio. Python 3.11+ standard library.
"""
import argparse
import asyncio
import base64
from collections import defaultdict, deque
from datetime import datetime, timedelta, timezone
import fcntl
import json
from pathlib import Path
import struct
import tempfile
import time

ROOT=Path(__file__).resolve().parents[1]
UPSTREAM={
    "earth":("rtserve.earthscope.org",18000),
    "epos":("rtserve.resif.fr",18000),
}
WINDOW=30_000
POOL=360_000


def metadata(record):
    if len(record)!=512 or record[6:7] not in (b"D",b"R",b"Q",b"M"):
        return None
    text=lambda i,j:record[i:j].decode("ascii").strip()
    id_=".".join((text(18,20),text(8,13),text(13,15),text(15,18)))
    year_be,=struct.unpack_from(">H",record,20)
    order=">" if 1900<=year_be<=2600 else "<"
    year,day,hour,minute,second,_,fraction,count,a,b=struct.unpack_from(order+"HHBBBBHHhh",record,20)
    hz=(a if a>0 else -1/a)*(b if b>0 else -1/b) if a and b else 0
    if not count or not hz:
        return None
    instant=datetime(year,1,1,tzinfo=timezone.utc)+timedelta(days=day-1,hours=hour,minutes=minute,
        seconds=second,microseconds=fraction*100)
    start=instant.timestamp()*1000
    if not record[36]&2:
        start+=struct.unpack_from(order+"i",record,40)[0]/10
    return id_,start,start+(count/hz)*1000


class Collector:
    def __init__(self, path, catalog):
        self.path=path
        self.rows=catalog
        self.records=defaultdict(lambda:deque(maxlen=200))
        self.connected={}
        self.last_digest=None

    async def command(self,writer,reader,command):
        writer.write(command.encode("ascii")+b"\r\n")
        await writer.drain()
        reply=await asyncio.wait_for(reader.readline(),10)
        if not reply.startswith(b"OK"):
            raise ConnectionError(f"Rejected SeedLink command {command!r}: {reply[:60]!r}")

    async def collect(self, provider):
        host,port=UPSTREAM[provider]
        rows=[row for row in self.rows if row["provider"]==provider]
        ids={row["id"] for row in rows}
        wait=2
        while True:
            writer=None
            try:
                reader,writer=await asyncio.wait_for(asyncio.open_connection(host,port),12)
                writer.write(b"HELLO\r\n")
                await writer.drain()
                await asyncio.wait_for(reader.readline(),10)
                await asyncio.wait_for(reader.readline(),10)
                for id_ in sorted(ids):
                    network, station, location, channel=id_.split(".")
                    await self.command(writer,reader,f"STATION {station} {network}")
                    await self.command(writer,reader,f"SELECT {location or '??'}{channel}.D")
                    # Live v3 DATA follows END; the archive snapshot warms up the browser meanwhile.
                    await self.command(writer,reader,"DATA")
                writer.write(b"END\r\n")
                await writer.drain()
                self.connected[provider]=True
                while True:
                    packet=await asyncio.wait_for(reader.readexactly(520),75)
                    if packet[:2]!=b"SL":
                        raise ConnectionError("Unexpected SeedLink v3 frame")
                    raw=packet[8:]
                    try:
                        info=metadata(raw)
                    except (ValueError,UnicodeError,struct.error):
                        continue
                    if info is None or info[0] not in ids:
                        continue
                    id_,start,end=info
                    if end<int(time.time()*1000)-POOL:
                        continue
                    queue=self.records[(provider,id_)]
                    if not any(point[0]==start for point in queue):
                        queue.append((start,end,raw))
                    wait=2
            except (ConnectionError,asyncio.TimeoutError,OSError,asyncio.IncompleteReadError) as error:
                self.connected[provider]=False
                print(f"{provider}: {error}. Retry in {wait}s.",flush=True)
            finally:
                if writer:
                    writer.close()
                    try:
                        await writer.wait_closed()
                    except OSError:
                        pass
            await asyncio.sleep(wait)
            wait=min(120,wait*2)

    def publish(self):
        now=int(time.time()*1000)
        files=[]
        for (provider,id_),records in sorted(self.records.items()):
            while records and records[0][1]<now-POOL:
                records.popleft()
            if not records:
                continue
            end=int(max(row[1] for row in records)//WINDOW)*WINDOW
            start=end-WINDOW
            matched=sorted(row for row in records if row[0]<end and row[1]>start)
            if not matched or matched[0][0]>start+50:
                continue
            # The browser performs channel, continuity, conflict and hash validation.
            raw=b"".join(row[2] for row in matched)
            host,port=UPSTREAM[provider]
            files.append(dict(id=id_,provider=provider,start=start,url=f"seedlink://{host}:{port}",
                              bytes=base64.b64encode(raw).decode("ascii")))
        signature=json.dumps(files,separators=(",",":"))
        if signature==self.last_digest:
            return
        self.last_digest=signature
        payload=json.dumps(dict(collected=now,records=files,connected=self.connected),separators=(",",":"))
        with tempfile.NamedTemporaryFile(mode="w",dir=self.path.parent,delete=False) as target:
            target.write(payload)
            temporary=Path(target.name)
        temporary.chmod(0o644)
        temporary.replace(self.path)

    async def run(self):
        async with asyncio.TaskGroup() as group:
            for provider in UPSTREAM:
                group.create_task(self.collect(provider))
            while True:
                self.publish()
                await asyncio.sleep(10)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out",type=Path,default=ROOT/"api/latest.json")
    args=parser.parse_args()
    args.out.parent.mkdir(parents=True,exist_ok=True)
    with (args.out.parent/".collector.lock").open("w") as lock:
        try:
            fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        except BlockingIOError:
            parser.exit(0,"A collector already owns this output directory.\n")
        rows=json.loads((ROOT/"data/stations.json").read_text())
        asyncio.run(Collector(args.out,rows).run())


if __name__=="__main__":
    main()
