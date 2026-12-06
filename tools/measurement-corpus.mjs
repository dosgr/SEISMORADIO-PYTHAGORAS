// SPDX-License-Identifier: AGPL-3.0-only
import {readFile} from 'node:fs/promises';
import {parse} from '../vendor/seismo-mseed.js';
import {analyze,select,sha} from '../src/seismic.js';

const file=name=>readFile(new URL('../'+name,import.meta.url));
const json=async name=>JSON.parse(await file(name));
export const seed=101;
function group(bytes) {
  const traces=new Map();
  for(const record of parse(bytes,false)) {
    if(!traces.has(record.id)) traces.set(record.id,[]);
    traces.get(record.id).push(record.raw);
  }
  return traces;
}
export async function corpus() {
  const catalog=await json('data/stations.json');
  const archive=await json('data/archive/fixture-manifest.json');
  const rows=[];
  for(const manifest of archive.data) {
    const bytes=await file('data/archive/'+manifest.file);
    if(await sha(bytes)!==manifest.sha256) throw Error('Invalid archive digest');
    const traces=group(bytes);
    for(const entry of manifest.channels) {
      const row=catalog.find(candidate=>candidate.id===entry.id&&candidate.provider===manifest.provider);
      rows.push(await analyze(Buffer.concat(traces.get(entry.id)),row,Date.parse(manifest.window_start),[],
        {historic:true,received:Date.parse(manifest.capture_utc),url:manifest.source_url,providerSha256:manifest.sha256}));
    }
  }
  const snapshots=[{name:'Greece archive',rows:select(rows,'greece')}];
  const baseline=new Map();
  for(const manifest of await json('tests/fixtures/Samos-manifest.json')) {
    const bytes=await file('tests/fixtures/'+manifest.file);
    if(await sha(bytes)!==manifest.sha256) throw Error('Invalid Samos digest');
    const traces=group(bytes);
    const found=[];
    for(const entry of manifest.channels) {
      const row=catalog.find(candidate=>candidate.id===entry.id);
      if(!row||!traces.has(entry.id)) continue;
      const start=Math.ceil(Date.parse(entry.start)/1000)*1000+15000;
      const observation=await analyze(Buffer.concat(traces.get(entry.id)),row,start,baseline.get(row.id)??[],
        {historic:true,received:Date.parse(manifest.captured),url:manifest.url,providerSha256:manifest.sha256});
      baseline.set(row.id,[observation.raw]);
      found.push(observation);
    }
    snapshots.push({name:'Samos '+manifest.phase,rows:select(found,'greece')});
  }
  if(snapshots.some(snapshot=>snapshot.rows.length<5)) throw Error('Incomplete archive fixture');
  return snapshots.map(snapshot=>({...snapshot,rows:snapshot.rows.map(({bytes,...trace})=>trace)}));
}
export function archiveAt(snapshots,seconds) {
  // A deliberately scheduled archive replay. UTC observation timestamps are preserved.
  const cycle=seconds%720;
  return snapshots[cycle<180?0:cycle<360?1:cycle<540?2:0];
}
