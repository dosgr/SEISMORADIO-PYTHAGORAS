#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-only
"""Recover the exact recorded inputs listed in the distributed experiment."""
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import io
import json
from pathlib import Path
import sys
import tarfile
from urllib.request import urlopen

directory=Path(sys.argv[1]).resolve()
bank=Path('assets/lab-bank')
manifest=json.loads((bank/'index.json').read_text())
bouzouki=json.loads((bank/'bouzouki-sources.json').read_text())
preview={item['file']:item['download'] for item in bouzouki}
bundles={
    'harp':'https://freepats.zenvoid.org/OrchestralStrings/ConcertHarp/ConcertHarp-SFZ+FLAC-20200702.tar.gz',
    'clarinet':'https://freepats.zenvoid.org/Reed/Clarinet1/Clarinet-SFZ-20190818.tar.xz',
}

def download(url,limit=24*1024*1024):
    if not url.startswith('https://'):raise ValueError('Expected HTTPS')
    with urlopen(url,timeout=40) as response:
        payload=response.read(limit+1)
    if not payload or len(payload)>limit:raise ValueError('Unexpected source size')
    return payload

def store(path,payload,expected):
    if sha256(payload).hexdigest()!=expected:raise ValueError('Input digest differs: '+path.name)
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_bytes(payload)

def fetch(kind,entries):
    recorded=[sample for sample in entries if 'inputSha256' in sample]
    if not recorded:return
    if kind in bundles:
        with tarfile.open(fileobj=io.BytesIO(download(bundles[kind])),mode='r:*') as archive:
            for sample in recorded:
                match=next(member for member in archive.getmembers()
                           if member.isfile() and Path(member.name).name==sample['filename'])
                if match.size>24*1024*1024:raise ValueError('Oversized sample')
                path=Path(match.name)
                out=directory/kind/path.parts[0]/'samples'/sample['filename']
                with archive.extractfile(match) as item:
                    store(out,item.read(),sample['inputSha256'])
            if kind=='clarinet':
                match=next(member for member in archive.getmembers() if member.isfile() and member.name.endswith('.sfz'))
                out=directory/kind/Path(match.name).parts[0]/Path(match.name).name
                with archive.extractfile(match) as item:out.write_bytes(item.read())
        return
    for sample in recorded:
        source=preview[sample['filename']] if kind=='bouzouki' else sample['source']
        store(directory/kind/Path(sample['filename']).name,download(source),sample['inputSha256'])

with ThreadPoolExecutor(5) as pool:
    list(pool.map(lambda value:fetch(*value),manifest.items()))
(directory/'bouzouki'/'sources.json').write_text(json.dumps(bouzouki,indent=2))
