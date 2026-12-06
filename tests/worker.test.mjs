import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {parse} from '../vendor/seismo-mseed.js';

const base=new URL('../',import.meta.url);
const fixtureName='earth-greek-HL-blank-HHZ-3min.mseed';
const raw=new Uint8Array(await readFile(new URL('data/archive/'+fixtureName,base)));
const id='HL.ARG..HHZ';
const bytes=Buffer.concat(parse(raw,false).filter(record=>record.id===id).map(record=>record.raw)).toString('base64');
const started=Date.parse('2026-12-03T23:55:15Z');
let now=Date.parse('2026-12-03T23:59:33Z'), phase='connected';
const received=[], timers=new Map();
const nativeSetTimeout=globalThis.setTimeout;
const nativeClearTimeout=globalThis.clearTimeout;
const nativeDateNow=Date.now;
const nativeFetch=globalThis.fetch;
let seq=0;

test('an outage retains actual last data and a new valid relay window recovers automatically',async()=>{
  Date.now=()=>now;
  globalThis.setTimeout=(fn,ms)=>{timers.set(++seq,{fn,ms});return seq;};
  globalThis.clearTimeout=id=>timers.delete(id);
  globalThis.postMessage=message=>received.push(message);
  globalThis.onmessage=null;
  globalThis.WebSocket=class {constructor(){throw Error('offline test transport');}};
  globalThis.fetch=async input=>{
    const url=new URL(input);
    if(url.protocol==='file:' && url.pathname.endsWith('/api/latest.json')) {
      if(phase==='offline')throw Error('relay offline');
      const start=started+(phase==='recovered'?15000:0);
      return Response.json({collected:now,records:[{id,provider:'earth',url:'seedlink://rtserve.earthscope.org:18000',start,bytes}]});
    }
    if(url.protocol==='file:')return new Response(await readFile(url));
    return new Response(null,{status:204});
  };
  const last=()=>received.filter(message=>message.name==='records').at(-1);
  const eventually=(pred)=>new Promise((resolve,reject)=>{
    const start=performance.now();
    const tick=()=>pred()?resolve():performance.now()-start>3000?reject(Error('worker timeout')):nativeSetTimeout(tick,10);
    tick();
  });
  const next=async()=>{
    const [key,timer]=[...timers].find(([,timer])=>timer.ms===30000);
    timers.delete(key);now+=30000;
    await timer.fn();
  };
  try {
    await import('../src/data-worker.js');
    onmessage({data:{name:'begin',relayEnabled:true,mode:'greece'}});
    await eventually(()=>last()?.records.some(row=>row.id===id&&!row.historic)&&[...timers.values()].some(t=>t.ms===30000));
    assert.equal(last().records.find(row=>row.id===id).availability,'delayed');
    const old=last().records.find(row=>row.id===id).sha256;
    phase='offline';await next();await next();
    const retained=last().records.find(row=>row.id===id);
    assert.equal(retained.sha256,old);
    assert.equal(retained.availability,'cached');
    phase='recovered';await next();
    const recovered=last().records.find(row=>row.id===id);
    assert.equal(recovered.windowStart,started+15000);
    assert.equal(recovered.availability,'delayed');
    assert.ok(last().records.every(row=>row.row.cc==='GR'));
    onmessage({data:{name:'stop'}});
  } finally {
    globalThis.setTimeout=nativeSetTimeout;
    globalThis.clearTimeout=nativeClearTimeout;
    globalThis.fetch=nativeFetch;
    Date.now=nativeDateNow;
  }
});
