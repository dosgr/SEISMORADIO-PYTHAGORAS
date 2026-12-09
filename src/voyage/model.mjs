// SPDX-License-Identifier: AGPL-3.0-only
export const channels=['ambient','symphony','space','traditional','bouzouki'];
export const modes=['harmony','memory','rhythm','quiz','infinity'];
export const pitch=n=>(n%12+12)%12;
export const mod=(n,m)=>(n%m+m)%m;
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
export const difficulties={relax:0,easy:1,normal:2,hard:3,expert:4,master:5,adaptive:2,infinity:5};
export function levelOf(text) {
  if(typeof text!=='string'||!/^[1-9][0-9]{0,255}$/.test(text)) throw Error('Invalid level (1–256 decimal digits)');
  return BigInt(text);
}
export function timemap(phrase) {
  const beats=[];let time=0;
  for(const bar of phrase.plan) {
    for(const count of bar.beatGroups) {
      for(let i=0;i<count;i++)beats.push({time:time+i*60/bar.bpm,accent:i===0});
      time+=count*60/bar.bpm;
    }
  }
  return beats;
}
export function extract(phrase) {
  const notes=phrase.notes.filter(note=>Number.isFinite(note.pitch)).map(({pitch,time,duration,velocity,instrument,cents=0,material,role})=>({pitch,time,duration,velocity,instrument,cents,material,role,frequency:440*2**((pitch-69+cents/100)/12)}));
  const isLead=n=>phrase.genre?n.role==='lead':n.instrument===phrase.lead;
  const lead=notes.filter(isLead).map(n=>pitch(n.pitch));
  const beats=timemap(phrase);
  const simultaneities=beats.map(({time})=>[...new Set(notes.filter(n=>n.instrument!=='drums'&&n.time<=time+.004&&n.time+n.duration>time+.004).map(n=>pitch(n.pitch)))].sort((a,b)=>a-b));
  const exact=phrase.arrangement?notes.filter(isLead).slice(0,32).map(n=>({
    // Keep pitch classes for the twelve touch controls. The artwork also
    // receives the full angular displacement of each sounding pitch.
    angle:pitch(n.pitch)+n.cents/100,
    phase:n.time/phrase.duration,
    weight:n.velocity/127,
  })):null;
  return {notes,lead,exact,atlasGenre:phrase.genre,absoluteTonic:phrase.tonic,degreeCents:phrase.degreeCents,leadInstrument:phrase.lead,beats,simultaneities,tonic:pitch(phrase.tonic),index:phrase.index,
    duration:phrase.duration,energy:phrase.mapping.energy,meter:[...phrase.plan[0].beatGroups],sources:phrase.sources,
    tuning:phrase.tuning??'equal',
    textures:phrase.notes.filter(note=>note.instrument==='soundscape').map(({scene,time,duration})=>({scene,time,duration}))};
}
export function entropy(seed,index=0) {
  let n=(seed^Math.imul(index+1,0x9e3779b9))>>>0;
  return limit=>{
    n=(n+0x6d2b79f5)>>>0;
    let x=Math.imul(n^(n>>>15),n|1);
    x^=x+Math.imul(x^(x>>>7),x|61);
    return ((x^(x>>>14))>>>0)%limit;
  };
}
export function makePuzzle(model,{mode,seed=1,difficulty='normal',level='1',page=0,streak=0,offset=0}={}) {
  if(!modes.includes(mode)||!Object.hasOwn(difficulties,difficulty))throw Error('Unknown mode or difficulty');
  const tier=difficulty==='adaptive'?clamp(streak,1,5):difficulties[difficulty];
  const draw=entropy(seed,model.index+page+offset), lead=model.lead;
  if(mode==='harmony') {
    const ordered=model.simultaneities.map((notes,index)=>({notes,index})).filter(row=>row.notes.length>=2);
    ordered.sort((a,b)=>a.notes.length-b.notes.length);
    const limit=Math.max(1,Math.ceil(ordered.length/3)), center=Math.round(tier/5*Math.max(0,ordered.length-limit));
    const selected=ordered[center+draw(limit)]??{notes:[model.tonic],index:0};
    return {public:{mode,pitches:selected.notes,at:model.beats[selected.index]?.time??0,tier},answer:selected.notes};
  }
  if(mode==='memory') {
    const length=Math.min(lead.length,3+tier*2), start=draw(lead.length-length+1);
    const sequence=lead.slice(start,start+length);
    return {public:{mode,sequence,tier},answer:sequence};
  }
  if(mode==='rhythm') {
    const from=Math.min(model.beats.length-1,offset);
    const beats=model.beats.slice(from,from+4+tier).map(b=>b.time);
    return {public:{mode,beats,tolerance:[.34,.27,.22,.18,.15,.13][tier],tier},answer:beats};
  }
  if(mode==='quiz') {
    const index=draw(lead.length), root=lead[index]??model.tonic;
    const distance=pitch((lead[(index+1+tier)%lead.length]??model.tonic)-root);
    const shift=distance||12,target=pitch(root+shift);
    const choices=[target,pitch(target+1),pitch(target+4),pitch(target+8)];
    for(let i=choices.length-1;i>0;i--) {
      const j=draw(i+1);[choices[i],choices[j]]=[choices[j],choices[i]];
    }
    return {public:{mode,root,shift,choices,tier},answer:[target]};
  }
  const rank=levelOf(level);
  const bits=rank.toString(2).length;
  const length=Math.min(30,3+bits+Math.floor(bits/5));
  const pages=1+Math.min(15,Math.floor(bits/6));
  if(!Number.isInteger(page)||page<0||page>=pages)throw Error('Invalid segment');
  const values=lead.length?lead:[model.tonic];
  const pos=Number((rank+BigInt(page))%BigInt(values.length));
  const start=[values[pos],model.tonic];
  const steps=Array.from({length},(_,i)=>{
    const a=values[(pos+i)%values.length], b=values[(pos+i+1)%values.length];
    const bit=Number((rank>>BigInt((i+page)%bits))&1n);
    const op=bits<4?'T':(bits<9?['T','I']:bits<15?['T','I','S']:['T','I','S','M'])[(draw(12)+bit+i)%(bits<9?2:bits<15?3:4)];
    return {op,k:pitch(b-a),voice:bits<9?0:(i+bit)%2,checkpoint:bits>=15&&(i%4===3||i===length-1)};
  });
  const challenge={mode,level,page,pages,start,steps,tier};
  return {public:challenge,answer:solveInfinity(challenge)};
}
export function solveInfinity({start,steps}) {
  const state=[...start], answers=[];
  for(const {op,k,voice,checkpoint} of steps) {
    if(op==='S')state.reverse();
    else if(op==='T')state[voice]=pitch(state[voice]+k);
    else if(op==='I')state[voice]=pitch(k-state[voice]);
    else if(op==='M')state[voice]=pitch(state[voice]+state[1-voice]+k);
    if(checkpoint)answers.push(...state);
  }
  return [...answers,...state];
}
export function grade(puzzle,submission) {
  const target=puzzle.answer;
  if(!Array.isArray(submission)||submission.length>128||!submission.every(Number.isFinite))return {ok:false,accuracy:0};
  const notes=puzzle.public.mode==='harmony'?[...submission].sort((a,b)=>a-b):submission;
  const threshold=puzzle.public.tolerance??0;
  const correct=target.filter((n,i)=>notes[i]!==undefined&&Math.abs(notes[i]-n)<=threshold).length;
  const accuracy=correct/Math.max(target.length,notes.length,1);
  return {ok:accuracy===1,accuracy};
}
// Absolute placement encodes pitch; shape family, edges and grouping encode channel-specific score structure.
export function structure(model,channel,seed,layer=0) {
  const draw=entropy(seed,model.index+layer*31);
  const lead=model.lead.length?model.lead:[model.tonic];
  const size=Math.min(lead.length,12);
  const start=draw(lead.length-size+1);
  const sequence=lead.slice(start,start+size);
  const motif=Array.from({length:Math.min(14,sequence.length*2)},(_,i)=>pitch(sequence[(i+draw(sequence.length))%sequence.length]-model.tonic));
  const base=[...new Set(model.simultaneities[draw(model.simultaneities.length)]??[])];
  const chords=base.length>1?base:[model.tonic,...sequence.slice(0,3)];
  const edges=motif.map((interval,i)=>[i,mod(i+(i%3===0?2:1)+(interval%4),motif.length)]);
  return {family:channel,tonic:model.tonic,sequence,chords,motif,edges,meter:model.meter,energy:model.energy,
    exact:model.exact,
    resonance:model.notes.filter(n=>n.material).map(n=>({pitch:pitch(n.pitch),frequency:n.frequency,
      cents:n.cents,phase:n.time/model.duration,duration:n.duration,velocity:n.velocity}))};
}
// Canonical for chosen metric: pitch transposition fixed by tonic, and both pitch reflections are compared.
export function signature(shape) {
  const a=shape.sequence.map(n=>pitch(n-shape.tonic));
  const b=shape.chords.map(n=>pitch(n-shape.tonic));
  const family=shape.family;
  const data=sign=>[
    shape.meter.join(','),a.map(n=>pitch(sign*n).toString(16)).join(''),
    b.map(n=>pitch(sign*n).toString(16)).sort().join(''),
    shape.motif.map(n=>pitch(sign*n).toString(16)).join('')
  ].join('/');
  return family+'/'+[data(1),data(-1)].sort()[0];
}
