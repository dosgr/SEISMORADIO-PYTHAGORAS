// SPDX-License-Identifier: AGPL-3.0-only
import * as section from './section-score.mjs';
import * as tonal from './tonal-library.mjs';
import { createState, performPhrase, stream, channels } from './orchestra.mjs';
import { tunings } from './orchestra-catalog.mjs';

export const version='infinite-orchestra-ensemble-3.0.0';
export {createState, channels};

const responses={
  ambient:['kalimba','woodBell'],symphony:['celesta','softReed'],
  space:['glassBell','metalReed'],traditional:['woodBell','reedPipe'],bouzouki:['kalimba','woodBell'],
};

const profiles={
  original:{width:1,velocity:1},wind:{width:1,velocity:.88},meditation:{width:1,velocity:.68},
  sleep:{width:2,velocity:.46},focus:{width:1,velocity:.60},
};
const pitchClass=n=>((n%12)+12)%12;
const offsets=[0,3,4,7,8,9];
const trunc=n=>Math.round(n*1e5)/1e5;
const chromatic=['equal','pythagorean','fiveLimit'];
const integerModal=new Set(['hijaz','kurdi','nikriz','sabah','niavent','hicazkarStudy']);
export function tuningFor(phrase,key) {
  if(Object.hasOwn(tonal.modalBends,phrase.mode)||integerModal.has(phrase.mode))return 'equal';
  const draw=stream(key+':intonation')();
  return chromatic[Math.floor(draw*chromatic.length)];
}

function currentForm(state,rows,expressive) {
  return section.generatePhrase(state,rows,expressive,tonal);
}

export function generatePhrase(before,rows,expressive=true) {
  const program=before.program??'original';
  const {state,phrase}=performPhrase(before,rows,expressive,currentForm,expressive?tuningFor:()=> 'equal');
  const key=[before.listenerSeed??before.seed,before.channel,program,phrase.section].join(':');
  const movement=stream(key+':movement');
  const palette=responses[before.channel];
  const material=palette[Math.floor(movement()*palette.length)];
  // Non-expressive evidence remains useful for structure comparison.
  const tuningId=phrase.tuning??(expressive?tuningFor(phrase,key):'equal');
  const tuning=tunings[tuningId];
  const hasPerformanceTuning=Object.hasOwn(phrase,'tuning');
  const set=tonal.scales[phrase.mode];
  const bends=expressive?(tonal.modalBends[phrase.mode]??{}):{};
  const notes=phrase.notes.map(note=>{
    if(hasPerformanceTuning||note.instrument==='soundscape'||/^(drums|timpani|daouli)$/.test(note.instrument))return note;
    return {...note,cents:note.cents+tuning[pitchClass(note.pitch-phrase.tonic)]};
  });
  const register=before.channel==='traditional'?69:before.channel==='symphony'?66:72;
  const {width,velocity}=profiles[program];
  const answer=stream([key,phrase.index,...phrase.sources].join(':')+':answer');
  const lead=notes.filter(note=>note.instrument===phrase.lead);
  let barStart=0;
  let previousPitch=register;
  let drafts=0;
  const colors=[];
  for(const [index,bar] of phrase.plan.entries()){
    if(index%width===0&&!(state.bar===state.form.bars&&index===phrase.plan.length-1)){
      const barEnd=barStart+bar.duration;
      const beat=60/bar.bpm;
      const begin=barStart+Math.max(beat*.65,bar.duration*(.34+answer()*.10));
      const theme=lead.findLast(note=>note.time<=begin)??lead[0];
      const next=lead.find(note=>note.time>begin);
      if(theme && barEnd-begin>beat*.35) {
        const length=Math.min(barEnd-begin,Math.max(beat*.28,(next?.time??barEnd)-begin+beat*.13));
        const active=notes.filter(note=>Number.isFinite(note.pitch)&&note.time<=begin&&note.time+note.duration>begin&&
          !/^(drums|timpani|daouli)$/.test(note.instrument));
        const candidates=Array.from({length:15},(_,j)=>register-7+j)
          .filter(p=>{const delta=pitchClass(p-theme.pitch);return set.includes(pitchClass(p-phrase.tonic))&&
            offsets.includes(delta)&&active.every(n=>![1,11].includes(pitchClass(p-n.pitch)));});
        if(candidates.length){
          const preferred=candidates.sort((a,b)=>Math.abs(a-previousPitch)-Math.abs(b-previousPitch)).slice(0,3);
          const val=preferred[Math.floor(answer()*preferred.length)];
          const relative=pitchClass(val-phrase.tonic);
          const cents=(bends[set.indexOf(relative)]??0)+tuning[relative];
          colors.push({instrument:'resonator',role:'answer',material,pitch:val,cents:trunc(cents),
            time:trunc(begin),duration:trunc(length),pan:index%2===0?.34:-.28,
            velocity:Math.round((27+phrase.mapping.energy*15+answer()*5)*velocity),
            station:theme.station,source:theme.source});
          previousPitch=val;
        }
        drafts++;
      }
    }
    barStart+=bar.duration;
  }
  notes.push(...colors);
  notes.sort((a,b)=>a.time-b.time);
  return {state,phrase:{...phrase,notes,tuning:tuningId,arrangement:material,
    answers:colors.length,answerSlots:drafts}};
}
