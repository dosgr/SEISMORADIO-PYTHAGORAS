// SPDX-License-Identifier: AGPL-3.0-only
// Build-only. Produces score snapshots, not answer keys.
import {mkdir,writeFile} from 'node:fs/promises';
import {generatePhrase,createState,version} from '../src/phrase-score.mjs';
import {extract,channels} from '../src/voyage/model.mjs';
import {snapshots} from '../future/agent/archive.mjs';
const source=await snapshots();
const root=new URL('../rank/corpus/',import.meta.url);
await mkdir(root,{recursive:true});
for(const [i,channel] of channels.entries()){
  const scores=Array.from({length:96},(_,n)=>{
    const {phrase}=generatePhrase(createState(42391+n*1009+i*70001,channel),source.priority);
    const model=extract(phrase);
    return {lead:model.lead,tonic:model.tonic,meter:model.meter,events:model.notes,leadInstrument:model.leadInstrument,index:model.index};
  });
  const digests=[...new Set(source.priority.map(row=>row.sha256))];
  await writeFile(new URL(channel+'.json',root),JSON.stringify({scoreVersion:version,digests,scores})+'\n');
}
