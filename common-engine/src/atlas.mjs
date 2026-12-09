// SPDX-License-Identifier: AGPL-3.0-only
import * as ensemble from './ensemble.mjs';
import {stream} from './orchestra.mjs';
import {atlasChannels,allChannels,pitchSets} from './atlas-catalog.mjs';
import {defaultRelaxationScenes,relaxationPalettes,relaxationProgrammeScenes} from './relaxation.mjs';
import {programs,resonators} from './orchestra-catalog.mjs';

export const previousVersion='infinite-orchestra-atlas-3.0.0';
export const version='infinite-orchestra-atlas-earth-3.0.0';
export {allChannels as channels};
const keys=['energy','brightness','transients','pulse','direction'];
const motion={
  chimes:['ancient','earth'],ancient:['greekFolk','oriental','chamber'],
  greekFolk:['chamber','celtic','oriental'],oriental:['world','chamber','meditation'],
  celtic:['chamber','world'],chamber:['jazz','laboratory','rock'],
  jazz:['blues','world','rock'],blues:['jazz','rock'],rock:['laboratory','chamber','jazz'],
  world:['oriental','earth','celtic'],laboratory:['focus','chimes','meditation'],
  focus:['earth','laboratory'],earth:['meditation','chimes'],meditation:['ancient','earth'],
};
const progression={
  drone:[0,0,0,0,0,0,0,0],reflection:[0,2,4,0,0,1,2,0],
  chamber:[0,3,1,4,0,5,3,4],dance:[0,0,4,0,3,0,4,0],
  blues:[0,0,0,0,5,5,0,0,7,5,0,7],swing:[1,4,0,0,1,4,5,4],
  riff:[0,0,3,0,5,3,0,0],ostinato:[0,0,2,0,0,0,4,0],strikes:[0,0,0,0],
};
const starts={
  drone:[[.08,.54],[.13,.77]],reflection:[[0,.32,.72],[.05,.20,.53,.81]],chamber:[[0,.22,.53,.75],[.08,.39,.66,.85]],
  dance:[[0,.14,.42,.71,.88],[.02,.29,.49,.69,.86]],blues:[[0,.17,.42,.67,.91],[.09,.33,.58,.82]],
  swing:[[0,.1667,.25,.5,.6667,.75],[.16,.33,.50,.66,.91]],riff:[[0,.13,.28,.44,.61,.8],[0,.16,.34,.47,.65,.82,.92]],
  ostinato:[[0,.25,.50,.75],[.04,.29,.54,.79]],strikes:[[.09,.36,.78],[.03,.22,.63,.88]],
};
const tension=[0,1,2,3,2,1,0,0];
const activity={original:1,wind:1,meditation:.81,sleep:.59,focus:.89};
const depth={original:1,wind:.96,meditation:.82,sleep:.70,focus:.91};
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const round=x=>Math.round(x*1e5)/1e5;
const mod=(n,d)=>((n%d)+d)%d;
const pick=(values,r)=>values[Math.min(values.length-1,Math.floor(r*values.length))];
const sum=items=>items.reduce((a,b)=>a+b,0);
const shift=(steps,index)=>steps[mod(index,steps.length)]+1200*Math.floor(index/steps.length);
const totalBars=32;

export function createState(seed,channel,program='original'){
  if(!Object.hasOwn(programs,program))throw Error('Unknown program');
  if(!Object.hasOwn(atlasChannels,channel))return ensemble.createState(seed,channel,program);
  return {seed:seed>>>0,listenerSeed:seed>>>0,channel,program,phrase:0,tempo:null,form:null,features:null};
}

function measurements(rows,previous){
  if(!Array.isArray(rows)||rows.length===0||rows.length>7||
    rows.some(row=>typeof row.id!=='string'||!/^[a-f0-9]{64}$/.test(row.sha256)||
      keys.some(key=>!Number.isFinite(row.normal?.[key])||row.normal[key]<0||row.normal[key]>1))) {
    throw Error('A phrase requires verified measurements');
  }
  return Object.fromEntries(keys.map(key=>{
    const values=rows.map(row=>row.normal[key]).sort((a,b)=>a-b);
    const median=(values[Math.floor((values.length-1)/2)]+values[Math.floor(values.length/2)])/2;
    const value=(median+sum(values)/values.length)/2;
    return [key,round(previous?.[key]==null?value:.70*previous[key]+.30*value)];
  }));
}

function formFor(state,features,expanded){
  const index=Math.floor(state.phrase/8);
  const old=state.form;
  if(old?.index===index)return old;
  const draw=stream([state.listenerSeed,state.channel,index,'form'].join(':'));
  let genre=state.channel;
  if(genre==='universal'){
    const neighbors=motion[old?.genre];
    genre=neighbors?pick(neighbors,.7*draw()+.3*features.energy):'chimes';
  }
  const palette=expanded?relaxationPalettes[state.channel]:null;
  if(palette&&index>0){
    const choices=palette.filter(candidate=>candidate!==old?.genre);
    genre=pick(choices,.64*draw()+.36*features.brightness);
  }
  const profile=atlasChannels[genre];
  const set=pick(profile.sets,.67*draw()+.33*features.brightness);
  const voice=pick(profile.orchestras,expanded&&profile.category==='relax'?.62*draw()+.38*features.transients:draw());
  const meter=pick(profile.meters,.64*draw()+.36*features.pulse);
  const target=profile.bpm[0]+(profile.bpm[1]-profile.bpm[0])*(.25+.48*features.energy+.25*draw());
  const desired=pick([47,48,50,52,53,55],draw());
  // Keep the tonal centre close when a different sound-world takes over.
  const tonic=old?old.tonic+clamp(desired-old.tonic,-2,2):desired;
  const degrees=pitchSets[set].length;
  const length=4+Math.floor(draw()*4);
  const subject=Array.from({length},(_,i)=>i===0?0:Math.floor(draw()*degrees)-Math.floor(degrees/3));
  const form={index,genre,set,voice,meter,target:round(target),tonic,subject,
    previousVoice:old?.voice[2]??null,previousTonic:old?.tonic??null};
  if(expanded&&profile.category==='relax'){
    const scenes=profile.scenes??defaultRelaxationScenes[genre];
    form.scene=pick(scenes,.58*draw()+.42*(.65*features.brightness+.35*features.direction));
    form.colorIndex=draw();
  }
  return form;
}

function scoreAtlas(before,rows,expressive,expanded){
  const features=measurements(rows,before.features);
  const form=formFor(before,features,expanded);
  const profile=atlasChannels[form.genre];
  const grammar=profile.grammar;
  const relaxation=expanded&&profile.category==='relax';
  const steps=pitchSets[form.set];
  const section=before.phrase%8;
  const program=before.program??'original';
  const rhythm=stream([before.listenerSeed,before.channel,before.phrase,'rhythm'].join(':'));
  const melody=stream([before.listenerSeed,before.channel,before.phrase,...rows.map(row=>row.sha256),'melody'].join(':'));
  const dynamics=stream([before.listenerSeed,before.channel,before.phrase,'motion'].join(':'));
  const selectedProgram=programs[program];
  const [lead,color,bass,accent]=form.voice;
  const leadInstrument=Object.hasOwn(resonators,lead)?'resonator':lead;
  const plan=[], notes=[];
  let tempo=before.tempo??form.target, position=0;
  let previousTone=before.lastTone??form.tonic*100+1200;
  let progressionIndex=grammar==='blues'?before.phrase*4:section*4;
  for(let i=0;i<4;i++){
    const bar=section*4+i;
    const target=form.target/depth[program]**-.41;
    const adjusted=target+6*(features.pulse-.5);
    tempo=round(tempo+clamp((adjusted-tempo)*.25,-2.8,2.8));
    const beat=60/tempo;
    const duration=sum(form.meter)*beat;
    const last=bar===totalBars-1;
    const measure=progression[grammar];
    const degree=last?0:measure[progressionIndex++%measure.length];
    const chromaticBlues=grammar==='blues';
    const root=chromaticBlues?degree*100:shift(steps,degree);
    const station=rows[(bar+form.index)%rows.length];
    const onset=rhythm()*.04;
    const mix=(.72+.18*features.energy+.13*tension[section]/3)*depth[program];
    const quiet=relaxation&&(form.genre==='sleep'||program==='sleep');
    const pitchFor=(step,octave)=>form.tonic*100+shift(steps,step)+1200*octave;
    function put(voice,offset,span,absolute,velocity,role,pan=0){
      const isModel=Object.hasOwn(resonators,voice);
      const pitch=Math.round(absolute/100);
      const cents=round(absolute-pitch*100+(expressive&&(role==='lead'||role==='answer')?(dynamics()-.5)*3:0));
      const local=clamp(offset,0,duration-.04);
      const note={time:round(position+local),duration:round(Math.max(.04,span)),pitch,cents,
        velocity:Math.round(clamp(velocity*mix*(quiet?.76:1),12,quiet?56:108)),pan,station:station.id,source:station.sha256,
        instrument:isModel?'resonator':voice,role,slide:0,vibrato:0,articulation:'natural',variant:Math.floor(dynamics()*4)};
      if(isModel){
        note.material=voice;
        if(relaxation)note.soft=quiet?.9:.55;
      }
      notes.push(note);
    }
    const rootPitch=form.tonic*100+root;
    // A one-bar crossfade reuses the previous orchestral anchor on a change of identity.
    const transition=bar===0&&form.previousVoice&&form.previousVoice!==bass;
    if(transition)put(form.previousVoice,0,duration*.72,form.previousTonic*100,35,'pivot',-.15);
    if(grammar==='swing'||grammar==='blues'){
      for(let j=0;j<4;j++){
        const walking=[0,300,700,1000][j];
        put(bass,(j/4)*duration,.67*beat,rootPitch-1200+walking,48,'bass',0);
      }
    }else if(grammar==='riff'||grammar==='dance'){
      let at=0;
      for(const [j,g] of form.meter.entries()){
        put(bass,at*beat,g*beat*.73,rootPitch+(j%2?700:0)-1200,51,'bass',0);
        at+=g;
      }
    }else{
      put(bass,0,duration+.08,rootPitch,grammar==='drone'?40:43,'bass');
    }
    const meterGrid=starts[grammar];
    let ticks=last?[.06,.40,.70]:meterGrid[bar%2];
    let keep=activity[program];
    if(form.genre==='sleep')keep=Math.min(keep,.52);
    if(relaxation)keep*= (profile.density??.76)*(.82+.24*features.transients);
    ticks=ticks.filter((_,index)=>index===0||(!relaxation&&index===ticks.length-1)||rhythm()<keep);
    if(relaxation&&i!==0&&!last&&grammar==='drone'&&rhythm()<.16+.19*(1-features.energy))ticks=[];
    for(const [j,fraction] of ticks.entries()){
      const subject=form.subject;
      const mirror=section===5?-1:1;
      const n=(j+bar+(section===6?1:0))%subject.length;
      const turn=section===6?subject.length-n-1:n;
      const gesture=last?(j===ticks.length-1?0:2-j):mirror*subject[turn]+(section===4&&j%2?1:0);
      const variant=!last&&section>=2&&melody()<features.transients*.34?(features.direction<.5?-1:1):0;
      const step=last?gesture:chromaticBlues?gesture:degree+gesture+variant;
      let pitch=pitchFor(step,1);
      const candidates=[pitch-1200,pitch,pitch+1200].filter(x=>x>=5350&&x<=8600);
      const reference=relaxation?.76*previousTone+.24*(6000+(profile.register??4)*100):previousTone;
      if(candidates.length)pitch=candidates.reduce((a,b)=>Math.abs(a-reference)<=Math.abs(b-reference)?a:b);
      previousTone=pitch;
      const at=(fraction+(relaxation?(.06+features.direction*.09)*rhythm():0))*duration+onset;
      const gap=(ticks[j+1]??.999)*duration-at;
      const sustain=relaxation?.79+features.energy*.16:grammar==='strikes'?.92:grammar==='drone'?.79:.67;
      put(lead,at,clamp(gap*sustain,.095,Math.max(.1,duration-at+.08)),pitch,
        (grammar==='riff'?62:56)+(j===0?5:0)+tension[section]*1.4-dynamics()*6,'lead',-.18);
    }
    if(!['drone','strikes'].includes(grammar)||i%2===0){
      const guide=chromaticBlues?rootPitch+1000:pitchFor(degree+Math.min(3,steps.length-1),0);
      const at=grammar==='swing'?.53:grammar==='blues'?.64:.48;
      const useChord=grammar==='swing'||grammar==='chamber'||grammar==='blues';
      put(color,at*duration,duration*.30,guide,39,'answer',.27);
      if(useChord){
        put(color,(at+.018)*duration,duration*.26,chromaticBlues?rootPitch+400:pitchFor(degree+2,0),35,'harmony',.18);
        put(color,(at+.031)*duration,duration*.26,chromaticBlues?rootPitch+700:pitchFor(degree+4,0),31,'harmony',.35);
      }
    }
    if(['dance','riff','swing','blues'].includes(grammar)){
      const pulses=grammar==='dance'?form.meter.map((_,j)=>sum(form.meter.slice(0,j))*beat):
        [0,.5*duration,.75*duration];
      for(const [k,at] of pulses.entries())put(accent,at,.28,100*(k===0?36:k===1?39:42),k===0?50:34,'pulse',.08);
    }
    if(grammar==='strikes'&&rhythm()<(quiet?.10:.34)+features.transients*(quiet?.12:.45))put(accent,.57*duration,.92,pitchFor(2,2),33,'color',.38);
    plan.push({duration:round(duration),bpm:tempo,beatGroups:form.meter,bar,rootCents:root});
    position+=duration;
  }
  const scene=selectedProgram.scenes?.[0]??profile.scene;
  if(relaxation){
    const palette=relaxationProgrammeScenes[program];
    const blend=palette&&before.phrase%3===2;
    const texture=blend?pick(palette,.65*form.colorIndex+.35*features.brightness):form.scene;
    notes.push({
      instrument:'soundscape',scene:texture,role:'environment',time:0,duration:round(position+.65),
      procedural:true,seed:Math.floor(rhythm()*4294967296),velocity:Math.round(20+features.energy*12),
      pan:(features.direction-.5)*.24,grain:2.1+features.transients*3.4,
      brightness:features.brightness,pulse:features.pulse,quiet:form.genre==='sleep'||program==='sleep',
      station:rows[0].id,source:rows[0].sha256,
    });
  }else if(scene)notes.push({instrument:'soundscape',scene,role:'environment',time:0,duration:round(position),
    seed:Math.floor(rhythm()*4294967296),velocity:Math.round(16+features.energy*12),
    pan:(dynamics()-.5)*.24,grain:1.9+features.transients*3.2,station:rows[0].id,source:rows[0].sha256});
  if(relaxation){
    // Leave room for genuinely sparse bars while retaining a melodic cue per phrase.
    const leadNotes=notes.filter(note=>note.role==='lead');
    if(leadNotes.length===0)throw Error('Missing melodic cue');
  }
  notes.sort((a,b)=>a.time-b.time);
  return {state:{...before,phrase:before.phrase+1,form,features,tempo,lastTone:previousTone},
    phrase:{index:before.phrase,section:form.index+1,channel:before.channel,program,genre:form.genre,mode:form.set,
      arrangement:form.voice.join('+'),tonic:form.tonic,tuning:form.set,degreeCents:steps,lead:leadInstrument,
      duration:round(position),style:grammar,theme:form.subject,plan,notes,mapping:features,
      sources:[...new Set(rows.map(row=>row.sha256))]}};
}

export function generatePreviousAtlas(before,rows,expressive=true){
  return Object.hasOwn(atlasChannels,before.channel)?
    scoreAtlas(before,rows,expressive,false):ensemble.generatePhrase(before,rows,expressive);
}

export function generatePhrase(before,rows,expressive=true){
  return Object.hasOwn(atlasChannels,before.channel)?
    scoreAtlas(before,rows,expressive,true):ensemble.generatePhrase(before,rows,expressive);
}
