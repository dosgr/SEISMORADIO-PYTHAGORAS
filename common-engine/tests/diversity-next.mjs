import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {createState,generatePhrase,channels,version} from '../src/ensemble.mjs';
import {programs} from '../src/orchestra-catalog.mjs';
const snapshots=JSON.parse(await readFile(new URL('./archive-inputs.json',import.meta.url)));
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('base64url').slice(0,22);

function signatures(phrase) {
  const pitched=phrase.notes.filter(n=>Number.isFinite(n.pitch)&&n.instrument!=='drums'&&n.instrument!=='daouli'&&n.instrument!=='timpani');
  const lead=pitched.filter(n=>n.instrument===phrase.lead);
  const tonic=lead[0]?.pitch??phrase.tonic;
  const structural=digest([
    phrase.plan.map(b=>b.beatGroups),
    pitched.filter(n=>n.instrument!=='resonator'||n.role==='answer')
      .map(n=>[(n.instrument===phrase.lead?1:n.role==='answer'?2:0),n.pitch-tonic,Math.round(n.time/phrase.duration*32)]),
  ]);
  const leadSignature=digest(lead.map(n=>[n.pitch-tonic,Math.round(n.time/phrase.duration*32)]));
  const rendition=digest([structural,phrase.duration,phrase.notes.map(({source,station,...note})=>note)]);
  return {structural,rendition,leadSignature};
}

const before=performance.now();
const results={};
const modeCounts={};
const recipeCounts={};
for(const channel of channels)for(const program of Object.keys(programs)){
  const structural=new Set(), rendition=new Set(), melody=new Set(), first=new Map();
  let sameListenerAdjacent=0, exactAdjacent=0, adjacentMelodies=0, identicalFirstCompared=0;
  let inputChanges=0, inputComparisons=0, clonesChecked=0;
  for(let n=0;n<100;n++){
    let state=createState(12000+n,channel,program);
    let previous;
    for(let i=0;i<400;i++){
      const rows=snapshots[(i>>>4)%snapshots.length];
      const result=generatePhrase(state,rows);
      const s=signatures(result.phrase);
      if(i===0){
        if(first.has(s.structural))identicalFirstCompared++;
        first.set(s.structural,true);
      }
      if(i%100===0){
        const alt=signatures(generatePhrase(state,snapshots[((i>>>4)+1)%snapshots.length]).phrase);
        if(alt.structural!==s.structural)inputChanges++;
        inputComparisons++;
        if(JSON.stringify(generatePhrase(state,rows))!==JSON.stringify(result))throw Error('replay mismatch');
        clonesChecked++;
      }
      state=result.state;
      modeCounts[result.phrase.mode]=(modeCounts[result.phrase.mode]??0)+1;
      recipeCounts[result.phrase.style]=(recipeCounts[result.phrase.style]??0)+1;
      if(previous?.structural===s.structural)sameListenerAdjacent++;
      if(previous?.rendition===s.rendition)exactAdjacent++;
      if(previous?.leadSignature===s.leadSignature)adjacentMelodies++;
      previous=s;
      structural.add(s.structural);rendition.add(s.rendition);melody.add(s.leadSignature);
    }
  }
  results[channel+'/'+program]={phrases:40000, structural:structural.size,rendition:rendition.size, melody:melody.size,
    secondaryOnly:rendition.size-structural.size, sameListenerAdjacent,exactAdjacent,adjacentMelodies,
    firstPhraseStructuralMatches:identicalFirstCompared,inputChanges,inputComparisons,clonesChecked};
}
const totals=Object.values(results).reduce((sum,group)=>{
  for(const [key,value] of Object.entries(group))sum[key]=(sum[key]??0)+value;
  return sum;
},{});
console.log(JSON.stringify({version,elapsedSeconds:(performance.now()-before)/1000,totals,results,modeCounts,recipeCounts},null,2));
