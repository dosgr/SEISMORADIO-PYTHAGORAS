// SPDX-License-Identifier: AGPL-3.0-only
import {writeFile} from 'node:fs/promises';
import {performance} from 'node:perf_hooks';
import {snapshots} from '../future/agent/archive.mjs';
import {createState,generatePhrase} from '../src/phrase-score.mjs';
import {channels,extract,modes,pitch,structure,signature} from '../src/voyage/model.mjs';
import {createSession} from '../future/agent/session.mjs';
import {solve} from '../future/agent/reference.mjs';

const rows=await snapshots(), total=Number(process.argv[2]??1000000);
const samples=192, records=[];
for(const [c,channel] of channels.entries()){
  let state=createState(101+c,channel);
  records.push(Array.from({length:samples},(_,i)=>{
    const data=generatePhrase(state,rows[['priority','greece','global'][Math.floor(i/16)%3]]);
    state=data.state;
    return extract(data.phrase);
  }));
}
function visibleRecipe(shape) {
  const {family,motif,tonic,chords,meter,sequence,edges}=shape;
  if(family==='ambient')return motif.join(',');
  if(family==='symphony')return Array.from({length:5},(_,i)=>
    chords.map((note,j)=>pitch(note+motif[(i+j)%motif.length]-tonic)).join(',')).join('/');
  if(family==='space')return motif.join(',')+'|'+edges.map(edge=>edge.join(':')).join(',');
  if(family==='traditional')return meter.join(',')+'|'+Array.from({length:5},(_,row)=>
    [...meter,...meter].map((_,i)=>motif[(row+i)%motif.length]).join(',')).join('/');
  return sequence.map(n=>n-sequence[0]).join(',')+'|'+Array.from({length:5},(_,row)=>sequence.map((_,i)=>motif[(i+row+1)%motif.length]).join(',')).join('/');
}
const start=performance.now(), stats=[];
for(const [c,channel] of channels.entries()){
  const sets=new Set(), adjacency=new Set(), visible=new Set();
  const count=Math.floor(total/5)+(c<total%5?1:0);
  for(let i=0;i<count;i++){
    const style=structure(records[c][i%samples],channel,i>>>0);
    sets.add(signature(style));
    visible.add(visibleRecipe(style));
    // Keep timed vertex identities. Omit pitches, colour, radius and absolute orientation.
    adjacency.add(style.edges.map(([a,b])=>a+':'+b).join('/'));
  }
  stats.push({channel,count,signatures:sets.size,motifEdgeLists:adjacency.size,visibleRecipes:visible.size});
}
const diversityMs=Math.round(performance.now()-start);
const structured=[];
for(const mode of modes){
  for(const level of mode==='infinity'?['1','10','100','1000','10000','1000000','1000001','9007199254740993','1'+'0'.repeat(255)]:['1']){
    let solved=0,totalSteps=0,maxPages=0,bytes=0,startBytes=0,latency=[];
    for(const channel of channels)for(const seed of [101,102,103,104]){
      const session=createSession(rows,{channel,mode,seed,level});
      for(let j=0;j<4;j++){
        const c=session.next();
        if(j===0)startBytes=Buffer.byteLength(JSON.stringify(c));
        bytes=Math.max(bytes,Buffer.byteLength(JSON.stringify(c)));
        const t=performance.now();const result=session.submit(c.id,solve(c));latency.push(performance.now()-t);
        totalSteps+=c.puzzle.steps?.length??0;maxPages=Math.max(maxPages,c.puzzle.pages??0);
        solved+=Number(result.ok);
      }
    }
    latency.sort((a,b)=>a-b);
    structured.push({mode,level,solved,attempts:latency.length,operationsPerSegment:totalSteps/latency.length,maxPages,
      maxChallengeBytes:bytes,exampleFirstBytes:startBytes,solverAndGradeP95ms:+latency[Math.ceil(.95*latency.length)-1].toFixed(4)});
  }
}
const matched=channels.map(channel=>{
  let changedBySeed=0,changedBySource=0;
  for(let seed=101;seed<133;seed++){
    const make=profile=>extract(generatePhrase(createState(seed,channel),rows[profile]).phrase);
    const base=make('greece');
    const changed=make('global');
    const first=visibleRecipe(structure(base,channel,seed));
    changedBySeed+=Number(first!==visibleRecipe(structure(base,channel,seed+100)));
    changedBySource+=Number(first!==visibleRecipe(structure(changed,channel,seed)));
  }
  return {channel,pairs:32,changedBySeed,changedBySource};
});
const report={method:'192 consecutive real-miniSEED-derived phrases/channel; deterministic geometry samples, not one million independent recordings',total,samplesPerChannel:samples,
  uniqueSignatures:stats.reduce((n,r)=>n+r.signatures,0),diversityMs,stats,matched,structured};
await writeFile(new URL('../docs/MEASUREMENTS.json',import.meta.url),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
