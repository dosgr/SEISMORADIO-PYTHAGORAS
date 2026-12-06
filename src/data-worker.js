// SPDX-License-Identifier: AGPL-3.0-only
import {parse} from '../vendor/seismo-mseed.js';
import {analyze,boundedBytes,decode,select,sha,status,WINDOW} from './seismic.js';
import {SeedLink} from './seedlink.js';

const directory=new URL('../data/',import.meta.url);
const STEP=WINDOW*1000;
let catalog=[], mode='priority', latest=new Map(), history=new Map(), seedlink;
let generation=0, timer, abort, snapshotAt=new Map(), failures=0, archiveOnly=false;
const timeout=(signal,ms=8500)=>AbortSignal.any([signal,AbortSignal.timeout(ms)]);
const accessor=(name)=>new URL(name,directory);
const send=(name,data)=>postMessage({name,...data});

async function transfer(bytes, rows, requested, meta={}) {
  const sources=new Map();
  for (const piece of parse(bytes,false)) {
    if (!sources.has(piece.id)) sources.set(piece.id,[]);
    sources.get(piece.id).push(piece.raw);
  }
  await Promise.all(rows.map(async row=>{
    const segments=sources.get(row.id);
    if (!segments) return;
    const canonical=new Uint8Array(segments.reduce((n,segment)=>n+segment.length,0));
    let offset=0;
    for (const part of segments) {canonical.set(part,offset);offset+=part.length;}
    return ingest(row,canonical,requested,meta);
  }));
}

async function ingest(row,bytes,start,meta={}) {
  const token=generation;
  const newerThan=(previous)=>!previous||start>previous.windowStart
    ||(start===previous.windowStart&&previous.historic&&!meta.historic);
  if (!newerThan(latest.get(row.id))) return;
  const baseline=(history.get(row.id)||[]).filter(point=>point.start<start).slice(-20);
  try {
    const record=await analyze(bytes,row,start,baseline.map(point=>point.features),meta);
    if (token!==generation||!newerThan(latest.get(row.id))) return;
    latest.set(row.id,record);
    history.set(row.id,[...baseline,{start,features:record.raw}].slice(-20));
  } catch { /* Missing, conflicting and unsupported windows are silently excluded from the score. */ }
}

function emit(next=Date.now()+STEP) {
  const rows=select(latest.values(),mode);
  const recent=rows.some(row=>!row.historic&&(Date.now()-row.windowEnd)<900000);
  send('records',{mode,records:rows.map(row=>({...row,availability:status(row,Date.now(),failures>1)})),next,
    state:rows.length?(recent?'dataReady':'retainedData'):'waitingData'});
}

async function localArchive(signal) {
  const manifest=await json('archive/fixture-manifest.json',signal,90000);
  await Promise.allSettled(manifest.data.map(async file=>{
    const data=await fetch(accessor(`archive/${file.file}`),{signal});
    const bytes=await boundedBytes(data);
    if (await sha(bytes)!==file.sha256) throw Error('archive-checksum');
    const rows=file.channels.map(channel=>catalog.find(row=>row.id===channel.id&&row.provider===file.provider)).filter(Boolean);
    return transfer(bytes,rows,Date.parse(file.window_start),
                    {received:Date.parse(file.capture_utc),url:file.source_url,transport:'FDSN',historic:true});
  }));
}

async function json(name,signal,max=2_000_000) {
  const data=await fetch(accessor(name),{signal,cache:'no-store'});
  return JSON.parse(new TextDecoder().decode(await boundedBytes(data,max)));
}

function fromProvider(signal,provider) {
  const rows=catalog.filter(row=>row.provider===provider && (mode!=='greece'||row.cc==='GR'));
  const groups=new Map();
  for (const row of rows) {
    const [net,,loc,cha]=row.id.split('.');
    const key=[row.url,net,loc,cha].join(' ');
    const members=groups.get(key)||[];
    members.push(row);
    groups.set(key,members);
  }
  return Promise.allSettled([...groups.values()].map(async members=>{
    const source=members[0], [network,,location,channel]=source.id.split('.');
    const start=Math.floor(Date.now()/STEP)*STEP-source.lag*1000-STEP;
    const params=new URLSearchParams({network,station:members.map(row=>row.id.split('.')[1]).join(','),
      location:location||'--',channel,starttime:new Date(start).toISOString(),
      endtime:new Date(start+STEP).toISOString(),nodata:'204'});
    const url=`${source.url}?${params}`;
    const bytes=await boundedBytes(await fetch(url,{signal:timeout(signal),cache:'no-store'}));
    const providerSha256=await sha(bytes);
    if (signal.aborted) return;
    return transfer(bytes,members,start,{url,providerSha256});
  }));
}

let relayEnabled=false;
async function relay(signal) {
  if(!relayEnabled)return;
  const response=await fetch(accessor('../api/latest.json'),{signal:timeout(signal,5000),cache:'no-store'});
  if(response.status===404||response.status===410){relayEnabled=false;return;}
  const recent=JSON.parse(new TextDecoder().decode(await boundedBytes(response,2_000_000)));
  if (!Array.isArray(recent.records)||recent.records.length>40) throw Error('relay-shape');
  await Promise.all(recent.records.map(async input=>{
    const row=catalog.find(candidate=>candidate.id===input.id&&candidate.provider===input.provider);
    if (!row || (mode==='greece'&&row.cc!=='GR') || typeof input.bytes!=='string' || input.bytes.length>250000
        || !Number.isSafeInteger(input.start) || input.start>Date.now() || input.start<Date.now()-86400000) return;
    const bytes=decode(input.bytes);
    const allowed=(row.provider==='epos'?'seedlink://rtserve.resif.fr:18000':'seedlink://rtserve.earthscope.org:18000');
    if (signal.aborted||input.url!==allowed) return;
    return ingest(row,bytes,input.start,{url:allowed,transport:'SeedLink relay',received:recent.collected});
  }));
}

function enoughFresh(transport) {
  const age=Date.now()-360000;
  const rows=select([...latest.values()].filter(item=>!item.historic&&item.windowEnd>age
    &&(!transport||item.transport===transport)),mode);
  const greek=rows.filter(row=>row.row.cc==='GR').length;
  return rows.length>=5&&(mode==='global'?rows.length-greek>=3:greek>=3);
}

function routeLive() {
  if(enoughFresh('SeedLink relay')) {
    if(seedlink){seedlink.close();seedlink=null;}
    send('health',{state:'connected'});
  } else if(!seedlink) {
    const rows=catalog.filter(row=>row.stream&&(mode!=='greece'||row.cc==='GR'));
    seedlink=new SeedLink(rows,state=>send('health',{state}));
    seedlink.start();
  }
}

async function update(token) {
  if (generation!==token||abort.signal.aborted) return;
  const signal=abort.signal;
  if (!archiveOnly) {
    const previous=Math.max(0,...[...latest.values()].filter(item=>!item.historic).map(item=>item.windowEnd));
    await Promise.allSettled([
      relay(signal),
      ...catalog.filter(row=>row.stream).map(async row=>{
        const packet=seedlink?.get(row);
        if (packet) return ingest(row,packet.bytes,packet.start,packet);
      }),
    ]);
    if (generation!==token) return;
    routeLive();
    const newest=Math.max(0,...[...latest.values()].filter(item=>!item.historic).map(item=>item.windowEnd));
    failures=newest>previous||Date.now()-newest<150000?0:failures+1;
    if (failures>0&&Date.now()-(snapshotAt.get(mode==='greece'?'greece':'wide')||0)>=900000) {
      // Prolonged outage needs an explicit archive resynchronization via the UI.
      send('health',{state:'resyncAvailable'});
    }
  }
  if (generation!==token) return;
  emit();
  timer=setTimeout(()=>update(token),STEP);
}

async function snapshot(token,signal) {
  const scope=mode==='greece'?'greece':'wide';
  if (signal.aborted || Date.now()-(snapshotAt.get(scope)||0)<900000) return;
  snapshotAt.set(scope,Date.now());
  // One grouped archival snapshot on entry or user-requested resynchronization.
  await Promise.allSettled(['earth','noa','epos'].map(provider=>fromProvider(signal,provider)));
  if (!signal.aborted&&select(latest.values(),mode).filter(row=>!row.historic).length<5)
    await Promise.allSettled(['gfz','scedc'].map(provider=>fromProvider(signal,provider)));
  if (generation===token&&!signal.aborted) {failures=0;emit();}
}

async function begin(message) {
  const token=++generation;
  abort?.abort();seedlink?.close();seedlink=null;clearTimeout(timer);
  abort=new AbortController();
  const signal=abort.signal;
  mode=message.mode||mode;
  archiveOnly=Boolean(message.archiveOnly);
  failures=0;
  try {
    if (!catalog.length) catalog=await json('stations.json',timeout(signal));
    await localArchive(signal);
    if (generation!==token||signal.aborted) return;
    emit();
    if (!archiveOnly) {
      await relay(signal).catch(()=>{});
      if(generation!==token||signal.aborted)return;
      routeLive();
      if(!enoughFresh())snapshot(token,signal);
    }
    await update(token);
  } catch (error) {
    if (generation===token&&!signal.aborted) send('problem',{message:String(error)});
  }
}

onmessage=({data})=>{
  if (data.name==='begin') {relayEnabled=data.relayEnabled===true;begin(data);}
  if (data.name==='mode') {
    mode=data.mode;
    // Reconnect on mode changes so a Greek-only subscription requests Greek selectors.
    begin({mode,archiveOnly});
  }
  if (data.name==='snapshot'&&!archiveOnly&&abort) snapshot(generation,abort.signal);
  if (data.name==='stop') {generation++;abort?.abort();seedlink?.close();clearTimeout(timer);}
};
