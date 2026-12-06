// SPDX-License-Identifier: AGPL-3.0-only
import {readFile} from 'node:fs/promises';
import {parse} from '../../vendor/seismo-mseed.js';
import {analyze,select,sha} from '../../src/seismic.js';

export const profiles=['priority','greece','global'];
const file=name=>readFile(new URL('../../data/'+name,import.meta.url));
export async function snapshots() {
  const catalog=JSON.parse(await file('stations.json'));
  const manifest=JSON.parse(await file('archive/fixture-manifest.json'));
  const rows=[];
  for(const entry of manifest.data){
    const bytes=await file('archive/'+entry.file);
    if(await sha(bytes)!==entry.sha256)throw Error('Archive SHA-256 mismatch');
    const traces=parse(bytes,false);
    for(const {id} of entry.channels) {
      const row=catalog.find(candidate=>candidate.id===id&&candidate.provider===entry.provider);
      rows.push(await analyze(Buffer.concat(traces.filter(trace=>trace.id===id).map(trace=>trace.raw)),row,
        Date.parse(entry.window_start),[],{historic:true,url:entry.source_url,received:Date.parse(entry.capture_utc)}));
    }
  }
  return Object.fromEntries(profiles.map(profile=>[profile,select(rows,profile).map(({id,normal,sha256,windowStart})=>({id,normal,sha256,windowStart}))]));
}
