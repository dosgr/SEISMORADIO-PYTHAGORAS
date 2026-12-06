// SPDX-License-Identifier: AGPL-3.0-only
import {parse} from '../vendor/seismo-mseed.js';
import {WINDOW} from './seismic.js';

export const SEEDLINK = 'wss://rtserve.earthscope.org/seedlink';
export function unpack(bytes) {
  if (bytes.length<18 || bytes[0]!==83 || bytes[1]!==69 || bytes[2]!==50 || bytes[3]!==68) return null;
  const sid=bytes[16], size=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).getUint32(4,true);
  return sid>0 && size>0 && bytes.length===17+sid+size ? bytes.subarray(17+sid) : null;
}

export class SeedLink {
  constructor(rows,onStatus=()=>{}) {
    this.rows=rows;
    this.onStatus=onStatus;
    this.packets=new Map();
    this.attempt=0;
    this.closed=false;
  }
  start() {
    if (!this.rows.length||this.closed) return;
    let socket;
    try {socket=new WebSocket(SEEDLINK);}
    catch {this.reconnect();return;}
    this.socket=socket;
    socket.binaryType='arraybuffer';
    const recent=new Date(Date.now()-110000).toISOString();
    const commands=this.rows.flatMap(row=>{
      const [net,sta,loc,channel]=row.id.split('.');
      return [`STATION ${net}_${sta}`,`SELECT ${loc}_${[...channel].join('_')}.2D`,`DATA ALL ${recent}`];
    });
    let pending='HELLO', lines=[];
    const send=(line)=>{pending=line; socket.send(line+'\r\n');};
    const arm=()=>{clearTimeout(this.watchdog); this.watchdog=setTimeout(()=>socket.close(),18000);};
    socket.onopen=()=>{arm();send('HELLO');};
    socket.onclose=()=>{clearTimeout(this.watchdog);if(!this.closed)this.reconnect();};
    socket.onerror=()=>socket.close();
    socket.onmessage=event=>{
      if (this.closed||socket!==this.socket) return;
      if (typeof event.data==='string') {
        lines.push(event.data);
        const reply=lines.join('').trim();
        if (pending==='HELLO') {
          if (!/SLPROTO:4\./i.test(reply)) return;
          lines=[];send('SLPROTO 4.0');return;
        }
        if (/^ERROR/i.test(reply)) {
          if(pending==='SLPROTO 4.0'){socket.close();return;}
          // Provider catalogs change. Ignore the rejected station and continue with the rest.
          while(commands.length&&!commands[0].startsWith('STATION ')) commands.shift();
        } else if (!/^OK/i.test(reply)) return;
        lines=[];
        if (commands.length) send(commands.shift());
        else {socket.send('END\r\n');arm();}
        return;
      }
      const payload=unpack(new Uint8Array(event.data));
      if (!payload) return;
      try {
        this.attempt=0; this.onStatus('connected');
        clearTimeout(this.watchdog);this.watchdog=setTimeout(()=>socket.close(),180000);
        for (const rec of parse(payload,false)) {
          if (!this.rows.some(row=>row.id===rec.id)) continue;
          const list=this.packets.get(rec.id)||[];
          const start=Number(rec.start)/1e6;
          if (!list.some(item=>item.start===start))
            list.push({start,end:start+rec.count/rec.hz*1000,bytes:rec.raw});
          const cutoff=Date.now()-360000;
          this.packets.set(rec.id,list.filter(item=>item.end>cutoff).slice(-180));
        }
      } catch { /* An unsupported frame never becomes a musical input. */ }
    };
  }
  reconnect() {
    this.onStatus('stationOffline');
    clearTimeout(this.retry);
    this.retry=setTimeout(()=>this.start(),Math.min(120000,1000*2**Math.min(7,++this.attempt)));
  }
  get(row) {
    const list=this.packets.get(row.id);
    if (!list?.length) return null;
    const last=Math.max(...list.map(item=>item.end));
    const end=Math.floor(last/(WINDOW*1000))*WINDOW*1000;
    const start=end-WINDOW*1000;
    const matched=list.filter(item=>item.start<end&&item.end>=start).sort((a,b)=>a.start-b.start);
    if(!matched.length) return null;
    const bytes=new Uint8Array(matched.reduce((n,item)=>n+item.bytes.length,0));
    let offset=0;
    for (const item of matched) {bytes.set(item.bytes,offset);offset+=item.bytes.length;}
    return {start,bytes,url:SEEDLINK,transport:'SeedLink 4'};
  }
  close() {
    this.closed=true;
    clearTimeout(this.retry);clearTimeout(this.watchdog);
    this.socket?.close();
    this.packets.clear();
  }
}
