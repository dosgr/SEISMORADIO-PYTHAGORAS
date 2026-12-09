// SPDX-License-Identifier: AGPL-3.0-only
import {analyze,boundedBytes,sha} from './seismic.js';

const base=new URL('../data/library/',import.meta.url);
let index;
const retained=new Map();
async function read(path,signal,limit){
  return boundedBytes(await fetch(new URL(path,base),{signal}),limit);
}

async function unpack(shard,signal){
  if(retained.has(shard.file)){
    const bytes=retained.get(shard.file);
    retained.delete(shard.file);retained.set(shard.file,bytes);
    return bytes;
  }
  const bytes=await read(shard.file,signal,512_000);
  if(await sha(bytes)!==shard.sha256)throw Error('Historical miniSEED checksum');
  retained.set(shard.file,bytes);
  while(retained.size>8)retained.delete(retained.keys().next().value);
  return bytes;
}

export async function historicalRows(catalog,mode,seed,round,signal){
  index??=JSON.parse(new TextDecoder().decode(await read('index.json',signal,900_000)));
  const {shards,windows}=index;
  const phase=((seed+round)%3+3)%3;
  const stationWindows=new Map();
  for(const window of windows){
    const shard=shards[window[0]];
    if(shard.periodIndex!==phase)continue;
    if(mode==='greece'&&shard.country!=='GR')continue;
    const entries=stationWindows.get(shard.id)??[];
    entries.push(window);stationWindows.set(shard.id,entries);
  }
  const greek=[],world=[];
  for(const [id,entries] of stationWindows){
    const bucket=shards[entries[0][0]].country==='GR'?greek:world;
    bucket.push([id,entries]);
  }
  function rotate(bucket){
    const at=(seed+Math.floor(round/3))%Math.max(1,bucket.length);
    return [...bucket.slice(at),...bucket.slice(0,at)];
  }
  const g=rotate(greek),w=rotate(world);
  const selected=(mode==='global'?[...w.slice(0,5),...g,...w.slice(5)]:mode==='priority'?[...g.slice(0,5),...w,...g.slice(5)]:g).slice(0,7);
  const results=await Promise.allSettled(selected.map(async([id,entries],ordinal)=>{
    const [key,start,offset,length,checksum]=entries[(seed+Math.floor(round/3)*17+ordinal*3)%entries.length];
    const shard=shards[key];
    const bytes=(await unpack(shard,signal)).slice(offset,offset+length);
    if(await sha(bytes)!==checksum)throw Error('Historical window checksum');
    const station=catalog.find(row=>row.id===id&&row.provider===shard.provider);
    return analyze(bytes,station,start,[],{historic:true,url:shard.url,transport:'Bundled miniSEED',received:Date.parse(shard.capture)});
  }));
  return results.flatMap(result=>result.status==='fulfilled'?[result.value]:[]);
}
