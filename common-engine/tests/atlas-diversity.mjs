import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {channels,createState,generatePhrase,version} from '../src/atlas.mjs';
import {programs} from '../src/orchestra-catalog.mjs';
const snapshots=JSON.parse(await readFile(new URL('./archive-inputs.json',import.meta.url)));
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0,24);
const leadOf=p=>p.notes.filter(n=>p.genre?n.role==='lead':n.instrument===p.lead);
const before=performance.now();
const globalPhrases=new Set(), globalMelodies=new Set(), globalThemes=new Set(), globalSets=new Set();
const signatures=new Map(), globalSignatures=new Set();
const totals={phrases:0,adjacentPhrases:0,changedInputs:0,inputTrials:0,exactReplay:0,compositions:0};
for(const channel of channels)for(const program of Object.keys(programs)){
  const byGroup=new Set();
  const byTheme=new Set();
  let archivedHits=0;
  for(let listener=0;listener<24;listener++){
    let state=createState(61000+listener,channel,program);
    const sequence=[];
    let previous;
    for(let index=0;index<32;index++){
      const rows=snapshots[(index>>>3)%snapshots.length];
      const result=generatePhrase(state,rows), p=result.phrase;
      const lead=leadOf(p);
      const start=lead[0]?.pitch??p.tonic;
      const contour=lead.map(n=>[n.pitch-start,Math.round(n.time/p.duration*48)]);
      const melody=digest(contour);
      const form=digest([p.theme??[],p.mode,p.plan[0].beatGroups]);
      const soundWorld=digest([...new Set(p.notes.map(n=>n.material??n.scene??n.instrument))].sort());
      const structure=digest([p.plan.map(b=>b.beatGroups),contour,p.notes.filter(n=>Number.isFinite(n.pitch))
        .map(n=>[n.role??(n.instrument===p.lead?'lead':'support'),n.pitch-start,Math.round(n.time/p.duration*48)])]);
      globalPhrases.add(structure);globalMelodies.add(melody);globalThemes.add(form);globalSets.add(soundWorld);
      byGroup.add(structure);byTheme.add(form);
      archivedHits+=previous===structure?1:0;previous=structure;
      sequence.push([structure,soundWorld,form]);
      if(index%8===0){
        const alt=generatePhrase(state,snapshots[1-((index>>>3)%snapshots.length)]);
        const altLead=leadOf(alt.phrase);
        const first=altLead[0]?.pitch??alt.phrase.tonic;
        const other=digest(altLead.map(n=>[n.pitch-first,Math.round(n.time/alt.phrase.duration*48)]));
        totals.changedInputs+=melody===other?0:1;totals.inputTrials++;
        if(JSON.stringify(generatePhrase(state,rows))!==JSON.stringify(result))throw Error('replay mismatch');
        totals.exactReplay++;
      }
      totals.phrases++;
      state=result.state;
    }
    totals.compositions++;
    globalSignatures.add(digest(sequence));
  }
  signatures.set(channel+'/'+program,{phrases:byGroup.size,themes:byTheme.size,adjacent:archivedHits});
  totals.adjacentPhrases+=archivedHits;
}
console.log(JSON.stringify({version,elapsedSeconds:(performance.now()-before)/1000, ...totals,compositionWindowPhrases:32,
  globalCompositions:globalSignatures.size,globalPhrases:globalPhrases.size,globalMelodies:globalMelodies.size,
  globalThemes:globalThemes.size,globalOrchestrations:globalSets.size,groups:Object.fromEntries(signatures)},null,2));
