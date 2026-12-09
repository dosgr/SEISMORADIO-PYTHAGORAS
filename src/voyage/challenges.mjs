// SPDX-License-Identifier: AGPL-3.0-only
import {difficulties,entropy,levelOf,pitch} from './model.mjs';
export const version='1.0.1';
export const kinds=['copy','complete','melody','infinity'];
export const advance=['copy','complete','melody'];
export const pitchNames=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
export const tierOf=(difficulty,round=0)=>difficulty==='adaptive'?Math.min(5,1+Math.floor(round/3)):difficulties[difficulty]??2;
export const linkKey=(a,b)=>Math.min(a,b)*12+Math.max(a,b);
export const equal=(a,b)=>a.length===b.length&&a.every((n,i)=>n===b[i]);

function tunedDegree(note,model) {
  const relative=((100*(note.pitch-model.absoluteTonic)+note.cents)%1200+1200)%1200;
  let best=0, distance=Infinity;
  for(const [index,cents] of model.degreeCents.entries()){
    const diff=Math.abs(cents-relative);
    const wrapped=Math.min(diff,1200-diff);
    if(wrapped<distance){distance=wrapped;best=index;}
  }
  return best;
}

export function interactive(model,{kind='copy',difficulty='normal',round=0,seed=1,minimum=0,channel='ambient'}={}) {
  if(!advance.includes(kind))throw Error('Unknown geometry game');
  const tier=tierOf(difficulty,round), random=entropy(seed,model.index+round*37);
  const targetLength=3+tier;
  const lead=model.notes.filter(note=>(model.atlasGenre?note.role==='lead':note.instrument===model.leadInstrument)&&note.time>=minimum);
  const available=lead.length?lead:model.notes.filter(n=>n.time>=minimum);
  const windowSize=Math.min(available.length,targetLength);
  const starts=minimum||!model.exact?[]:available.flatMap((note,index)=>{
    if(index+windowSize>available.length)return [];
    return model.beats.some(beat=>beat.accent&&Math.abs(beat.time-note.time)<.105)?[index]:[];
  });
  const start=minimum?0:starts.length?starts[random(starts.length)]:random(Math.max(1,available.length-windowSize+1));
  const span=available.slice(start,start+windowSize);
  if(!span.length)return null;
  const tuningGrid=kind==='melody'&&tier>=4&&model.degreeCents?.length>=5?model.degreeCents:null;
  let points=span.map(n=>tuningGrid?tunedDegree(n,model):pitch(n.pitch)), times=span.map(n=>n.time);
  if(kind!=='melody') {
    const seen=new Set(), source=[];
    const harmony=model.exact?model.notes.filter(n=>n.time>=minimum&&
      !['drums','daouli','timpani'].includes(n.instrument)):[];
    for(const n of [...span,...available,...harmony])if(!seen.has(pitch(n.pitch))){
      seen.add(pitch(n.pitch));source.push(n);
      if(source.length===targetLength)break;
    }
    if(source.length<2)return null;
    points=source.map(n=>pitch(n.pitch));times=source.map(n=>n.time).sort((a,b)=>a-b);
  }
  if(kind==='complete')points.sort((a,b)=>a-b);
  const curve=channel==='ambient'?'arc':channel==='traditional'?'meander':'straight';
  const clues={kind,tier,points,times,curve,ordered:kind==='melody'||tier>=2};
  if(model.exact&&kind==='melody')clues.frequencies=span.map(n=>n.frequency);
  if(tuningGrid)clues.grid=tuningGrid;
  if(kind!=='complete')return clues;
  const closed=points.length>=3, edges=points.slice(1).map((n,i)=>[points[i],n]);
  if(closed)edges.push([points.at(-1),points[0]]);
  const shuffled=edges.map((_,i)=>i);
  for(let i=shuffled.length-1;i>0;i--){
    const j=random(i+1);[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];
  }
  const holes=new Set(shuffled.slice(0,Math.min(edges.length-1||1,1+Math.floor(tier/2))));
  return {...clues,visible:edges.filter((_,i)=>!holes.has(i)),missing:edges.filter((_,i)=>holes.has(i))};
}
export function geometryAnswer(challenge) {
  return challenge.kind==='complete'?challenge.missing.flat():challenge.points;
}
export function geometryGrade(challenge,answer) {
  if(!Array.isArray(answer)||answer.length>32||answer.some(n=>!Number.isInteger(n)||n<0||n>=(challenge.grid?.length??12)))return false;
  if(challenge.kind==='complete'){
    const expected=challenge.missing.map(([a,b])=>linkKey(a,b)).sort((a,b)=>a-b);
    const actual=[];
    for(let i=0;i+1<answer.length;i+=2)actual.push(linkKey(answer[i],answer[i+1]));
    return answer.length%2===0&&equal(expected,actual.sort((a,b)=>a-b));
  }
  if(challenge.ordered)return equal(challenge.points,answer);
  return equal(challenge.points,answer)||equal([...challenge.points].reverse(),answer);
}

export function infinityProfile(level) {
  const rank=levelOf(level), bits=rank.toString(2).length;
  return {segments:(1n+rank/8n).toString(),rows:Math.min(22,4+Math.floor(bits/2)),
    width:Math.min(7,2+Math.floor(bits/4)),registers:bits>=12?2:1,modulus:bits>=24?17:bits>=8?13:7};
}
const modDegree=(value,n)=>(value%n+n)%n;
function transition(a,b,move,c) {
  if(c.registers===1)return [(a+move.k+(move.op===2?move.x:0))%c.modulus,0];
  if(move.op===0)return [(a+move.k)%c.modulus,b];
  if(move.op===1)return [b,(a+move.k)%c.modulus];
  return [(a+b+move.k)%c.modulus,(b+move.x)%c.modulus];
}
function digest(text) {
  let n=2166136261;
  for(const char of text)n=Math.imul(n^char.charCodeAt(0),16777619);
  return n>>>0;
}
export function routePuzzle(model,{level='1',segment='0',seed=1}={}) {
  const c=infinityProfile(level);
  if(typeof segment!=='string'||!/^(0|[1-9][0-9]{0,255})$/.test(segment)||BigInt(segment)>=BigInt(c.segments))throw Error('Invalid segment');
  const random=entropy(seed^digest(level+'/'+segment),model.index);
  const tuned=levelOf(level)>=256n&&model.degreeCents?.length>=5;
  if(tuned)c.modulus=model.degreeCents.length;
  const tune=tuned?model.notes.filter(note=>note.role==='lead').map(note=>tunedDegree(note,model)):
    model.lead.length?model.lead:[model.tonic];
  if(!tune.length)tune.push(0);
  const initial=[tuned?tune[0]:model.tonic%c.modulus,0];
  const rows=Array.from({length:c.rows},(_,i)=>Array.from({length:c.width},(_,j)=>{
    const x=tune[(i+j)%tune.length];
    const k=1+((tuned?modDegree(tune[(i+j+1)%tune.length]-x,c.modulus):pitch(tune[(i+j+1)%tune.length]-x))+random(7))%(c.modulus-1);
    const op=c.registers===2?random(3):0;
    return {x,k,op,id:j,gate:(i>0&&c.width>2&&random(3)===0)?(j+random(c.width))%c.width:null};
  }));
  let a=initial[0], b=initial[1], prior=-1;
  for(const row of rows){
    let choices=row.filter(m=>m.gate===null||m.gate===prior);
    if(!choices.length){row[0].gate=null;choices=[row[0]];}
    const pick=choices[random(choices.length)];
    [a,b]=transition(a,b,pick,c);prior=pick.id;
  }
  return {kind:'infinity',level,segment,...c,rows,initial,target:[a,b],...(tuned?{degreeCents:model.degreeCents}:{})};
}
export function moveRoute(challenge,state,move) {
  if(!move||(move.gate!==null&&move.gate!==state.last))return null;
  return {values:transition(...state.values,move,challenge),last:move.id};
}
export function routeGrade(challenge,answer) {
  if(!Array.isArray(answer)||answer.length!==challenge.rows.length||!answer.every(Number.isInteger))return false;
  let state={values:challenge.initial,last:-1};
  for(let i=0;i<answer.length;i++){
    state=moveRoute(challenge,state,challenge.rows[i][answer[i]]);
    if(!state)return false;
  }
  return equal(state.values,challenge.target);
}
export function solveRoute(challenge) {
  let frontier=new Map([['start',{values:challenge.initial,last:-1,path:[]}]]);
  for(const row of challenge.rows){
    const next=new Map();
    for(const state of frontier.values())for(const move of row){
      const result=moveRoute(challenge,state,move);
      if(result)next.set(result.values.join(',')+':'+result.last,{...result,path:[...state.path,move.id]});
    }
    frontier=next;
  }
  return [...frontier.values()].find(s=>equal(s.values,challenge.target))?.path??null;
}
export function publicChallenge(challenge,actor) {
  if(challenge.kind==='infinity')return challenge;
  if(actor==='agent')return challenge.kind==='complete'?{kind:challenge.kind,points:challenge.points,visible:challenge.visible}:challenge;
  const {kind,tier,times,visible,points,missing,curve}=challenge;
  return kind==='complete'?{kind,tier,visible,curve,vertices:points.length,candidates:[...points],required:missing.length}:
    {kind,tier,times,curve,demonstration:points};
}
