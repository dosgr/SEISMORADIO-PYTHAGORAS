// SPDX-License-Identifier: AGPL-3.0-only
import * as original from './music-forms.mjs';
const {channelVoices}=original;

export const version='section-score-2.0.2';
export const channels=Object.keys(channelVoices);
export const repeatWindow=7200;
const fields=['energy','brightness','transients','pulse','direction'];
const ranges={piano:[60,79],harp:[60,81],cello:[50,68],violin:[62,81],horn:[53,72],
  glass:[62,81],pluck:[60,81],clarinet:[55,81],bouzouki:[57,76]};
const sustained=new Set(['strings','orbit','violin','accordion','cello','horn','clarinet','flogera']);
const pan={piano:-.20,harp:.28,cello:-.29,violin:.20,horn:-.16,strings:.12,clarinet:.12,
  flogera:-.27,laouto:-.23,santouri:.26,daouli:.12,bouzouki:-.06,baglamas:.37,tzouras:.25,
  guitar:-.35,accordion:.28,pluck:.18,glass:-.20,orbit:.05,drums:.04,bass:0,timpani:.12};
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
const mod=(value,base)=>((value%base)+base)%base;
const pick=(values,weight)=>values[clamp(Math.floor(weight*values.length),0,values.length-1)];
const sum=values=>values.reduce((a,b)=>a+b,0);
const round=value=>+value.toFixed(5);
const pitchAt=(tonic,scale,degree)=>tonic+scale[mod(degree,scale.length)]+12*Math.floor(degree/scale.length);

export function createState(seed,channel) {
  if(!Object.hasOwn(channelVoices,channel)) throw Error('Unknown channel');
  return {seed:seed>>>0,channel,phrase:0,section:0,form:null,bar:0,bpm:null,pitch:null,dynamics:null,features:null,clock:0,memory:[]};
}

function random(state) {
  state.seed=(state.seed+0x6d2b79f5)>>>0;
  let x=state.seed;
  x=Math.imul(x^(x>>>15),x|1);x^=x+Math.imul(x^(x>>>7),x|61);
  return ((x^(x>>>14))>>>0)/4294967296;
}

function readFeatures(rows,previous) {
  if(!rows.length||rows.length>7||rows.some(row=>!row.id||!/^[a-f0-9]{64}$/.test(row.sha256)||
      fields.some(key=>!Number.isFinite(row.normal?.[key])||row.normal[key]<0||row.normal[key]>1))) {
    throw Error('A phrase requires validated seismic observations');
  }
  return Object.fromEntries(fields.map(key=>{
    const values=rows.map(row=>row.normal[key]).sort((a,b)=>a-b);
    const middle=(values[Math.floor((values.length-1)/2)]+values[Math.floor(values.length/2)])/2;
    const value=.70*middle+.30*sum(values)/values.length;
    return [key,round(previous?.[key]==null?value:.73*previous[key]+.27*value)];
  }));
}

function nearest(pitch,previous,[low,high]) {
  const minimum=Math.ceil((low-pitch)/12), maximum=Math.floor((high-pitch)/12);
  return pitch+12*clamp(Math.round((previous-pitch)/12),minimum,maximum);
}

const progressions={
  pedal:[[0,0,2,0],[0,2,0,0],[0,0,3,1],[0,1,2,0],[0,3,2,1]],
  open:[[0,4,2,1],[0,2,3,4],[0,3,1,2],[0,1,4,3],[0,3,4,0]],
  tonal:[[0,5,3,4],[0,2,3,4],[0,3,1,4],[0,4,5,3],[0,6,3,4]],
};
const modalCadences={
  hijaz:[[2,1,0],[3,2,1,0],[1,0,-1,0]],usak:[[3,2,1,0],[2,1,0],[1,0,-1,0]],
  sabah:[[3,2,1,0],[2,3,1,0],[3,2,0]],rast:[[4,2,1,0],[2,1,0],[1,0,-1,0]],
  nikriz:[[3,2,1,0],[2,1,0],[4,2,0]],kurdi:[[2,1,0],[3,1,0],[1,0,-1,0]],
};
const modalSubjects={
  hijaz:[[0,1,2,1],[0,2,3,2]],usak:[[0,1,2,3],[0,-1,1,2]],
  sabah:[[0,1,3,2],[0,2,3,1]],rast:[[0,2,3,4],[0,-1,1,2]],
  kurdi:[[0,1,2,1],[0,-1,1,0]],nikriz:[[0,2,3,4],[0,3,4,2]],
};
const cadences=[[2,1,0],[3,2,0],[1,-1,0],[4,2,1,0]];
const textures=['underlay','counterline','interlocking','lighter'];

function chooseRecipe(state,features,draw,{recipes,brightModes}) {
  const cutoff=state.clock-repeatWindow;
  state.memory=state.memory.filter(entry=>entry.at>cutoff);
  const recent=new Set(state.memory.map(entry=>entry.key));
  const tail=state.memory.slice(-12);
  const brightCount=tail.filter(entry=>brightModes.has(entry.mode)).length;
  const last=tail.at(-1);
  let best,highest=-Infinity;
  for(const candidate of recipes[state.channel]) {
    if(recent.has(candidate.key))continue;
    const {profile,mode}=candidate;
    const energyCloseness=1-Math.abs(profile.energy-(.68*features.energy+.32*features.transients));
    const bright=brightModes.has(mode);
    const moodMatch=bright?features.brightness:1-features.brightness;
    const repeatedMode=tail.filter(entry=>entry.mode===mode).length;
    const repeatedStyle=tail.slice(-6).filter(entry=>entry.style===profile.id).length;
    const rating=2*draw()+.8*energyCloseness+.36*moodMatch-.35*repeatedMode-.43*repeatedStyle
      -(bright&&brightCount>=4?.9:0)-(mode==='major'?.24:0)
      -(last?.style===profile.id?.77:0)-(last?.mode===mode?.55:0);
    if(rating>highest){best=candidate;highest=rating;}
  }
  // With at least 68 recipes and three-minute forms, the two-hour window cannot exhaust the table.
  if(!best)throw Error('Music form catalog exhausted');
  state.memory=[...state.memory,{key:best.key,style:best.profile.id,mode:best.mode,at:state.clock}];
  return best;
}

const nextBpm=(current,target)=>round(current==null?target:current+clamp((target-current)*.24,-1.15,1.15));

function formLength(beats,initial,target,seconds) {
  let duration=0, bpm=initial, bars=0, best, error=Infinity;
  do {
    for(let i=0;i<8;i++){
      bpm=nextBpm(bpm,target);
      duration+=beats*60/bpm;
    }
    bars+=8;
    if(duration>=180&&duration<=300&&Math.abs(duration-seconds)<error) {
      best=bars;
      error=Math.abs(duration-seconds);
    }
  } while(duration<seconds);
  return best;
}

function startForm(state,voices,features,draw,library) {
  const previous=state.form;
  const {profile,mode,meter,grid,rhythm,key}=chooseRecipe(state,features,draw,library);
  const scale=library.scales[mode];
  const tonicOptions=[-5,-3,-2,0,2,3,5].map(interval=>voices.tonic+interval)
    .filter(tonic=>!previous||scale.includes(mod(previous.tonic-tonic,12)));
  const alternatives=tonicOptions.filter(tonic=>tonic!==previous?.tonic);
  const tonic=pick(alternatives.length?alternatives:tonicOptions,.45*features.direction+.55*draw());
  const lead=pick(voices.leads,.43*features.brightness+.57*draw());
  const texture=pick(textures,draw());
  const color=voices.color===lead||texture==='counterline'?voices.alternate:voices.color;
  const companion=color===lead?voices.color:color;
  const targetBpm=round(profile.bpm[0]+(profile.bpm[1]-profile.bpm[0])*
    (.16+.36*features.energy+.23*features.pulse+.20*draw()));
  const targetSeconds=207+47*draw()+8*(1-features.transients);
  const bars=formLength(sum(meter),state.bpm,targetBpm,targetSeconds);
  const direction=features.direction>.49?1:-1;
  const interval=pick([1,2,3],.50*features.brightness+.50*draw());
  const answer=pick([-2,-1,1,2],.54*features.pulse+.46*draw());
  const subject=library.modalSubjects?.[mode]??modalSubjects[mode];
  const theme=subject?pick(subject,.50*features.direction+.50*draw()):
    [0,direction*interval,direction*interval+answer,direction];
  const feel=profile.free?(state.channel==='bouzouki'?'taximi':'lament'):
    state.channel==='traditional'||state.channel==='bouzouki'?'dance':'measured';
  const family=scale.length===5&&profile.voicing==='tonal'?'open':profile.voicing;
  const harmony=pick(progressions[family],draw());
  const cadence=pick(modalCadences[mode]??cadences,draw());
  return {bars,meter,mode,lead,color:companion,bpm:round(targetBpm),feel,theme,tonic,style:profile.id,
    energy:profile.energy,mood:profile.mood,grid,rhythm,key,texture,voicing:family,cadence,
    pickup:previous?.theme??theme,pivot:previous?.tonic??tonic,
    progression:harmony};
}

function chordTones(tonic,scale,degree) {
  const pitches=Array.from({length:scale.length-1},(_,i)=>pitchAt(tonic,scale,degree+i+1));
  const root=pitchAt(tonic,scale,degree);
  const closest=target=>pitches.reduce((a,b)=>Math.abs(a-root-target)<=Math.abs(b-root-target)?a:b);
  return [root,closest(3.5),closest(7)];
}

function emitBar(notes,config) {
  const {channel,profile,form,features,beat,length,offset,bar,section,level,rows,draw,expressive,library}=config;
  const {meter,mode,lead,color,feel,theme,progression,texture,voicing,cadence,tonic}=form;
  const scale=library.scales[mode], beats=sum(meter);
  const greek=feel!=='measured', free=feel==='taximi'||feel==='lament';
  const last=bar===form.bars-1, penultimate=bar===form.bars-2;
  const eight=bar%8;
  const phase=Math.floor(4*bar/form.bars);
  const degree=last?0:penultimate?progression[3]:phase===2&&eight===5?progression[1]:progression[Math.floor(eight/2)];
  const [rootPitch,third,fifth]=chordTones(tonic,scale,degree);
  const colorPitch=nearest(last?fifth:third,65,[57,77]);
  const slot=(section+Math.floor(bar/8))%rows.length;
  const getRow=role=>rows[(slot+role)%rows.length];
  const pitchBend=pitch=>library.modalBends[mode]?.[scale.indexOf(mod(pitch-tonic,12))]??0;

  function play(instrument,at,span,pitch,velocity,role,articulation='natural',slide=0) {
    const nuance=draw()-.5,jitter=draw()-.5;
    const local=clamp(at*beat+(expressive?jitter*(free?.028:.014):0),0,length-.055);
    const cents=expressive?pitchBend(pitch)+nuance*(sustained.has(instrument)?5:2):0;
    const row=getRow(role);
    notes.push({instrument,station:row.id,source:row.sha256,time:round(offset+local),
      duration:round(clamp(span*beat,.05,length-local+.13)),pitch,
      velocity:Math.round(clamp(velocity+(expressive?5*nuance:0),16,112)),pan:pan[instrument]??0,
      articulation:expressive?articulation:'natural',cents:round(cents),
      vibrato:expressive&&instrument===lead&&sustained.has(instrument)?round(6+level*14):0,
      slide:expressive?slide:0,variant:Math.floor((nuance+.5)*4)});
  }

  // A quiet bed crosses each bar line, including breaths, pickups, and the final cadence.
  const bedPitch=nearest(bar===0?form.pivot:bar===1||last||free||voicing==='pedal'?tonic:fifth,channel==='space'?53:58,[45,67]);
  play(profile.bed,0,beats+.15,bedPitch,24+14*level+(texture==='underlay'?5:0),2,'legato');
  if((channel==='symphony'||channel==='space')&&voicing!=='pedal'&&texture!=='lighter'&&bar>0) {
    play(profile.bed,.12,beats-.05,nearest(third,64,[55,74]),23+13*level,2,'legato');
  }

  const bass=profile.bass===lead?'strings':profile.bass;
  const bassRegister=channel==='space'?38:49;
  if(greek||channel==='space') {
    let at=0;
    for(const [index,group] of meter.entries()) {
      if(!free||index===0||index===2&&texture!=='lighter') {
        const pitch=nearest(bar===0&&index===0?form.pivot:index%2?fifth:rootPitch,bassRegister,[33,59]);
        play(bass,at,group*(free?.91:.75),pitch,32+18*level+(index===0?5:0),1);
      }
      at+=group;
    }
  } else {
    play(bass,0,beats-.1,nearest(bar===0?form.pivot:rootPitch,48,[40,55]),30+19*level,1,'legato');
  }

  const closesPhrase=eight===7, opening=bar<4;
  const accents=!free&&!opening&&(form.energy>.52||level>.48)&&texture!=='lighter';
  if(accents&&channel==='traditional') play('daouli',0,.46,36,32+21*level,3,'staccato');
  if(accents&&channel==='space') {
    play('drums',0,.3,36,42+18*level,3);
    play('drums',beats*.50,.23,39,35+18*level,3);
    if(features.transients>.47) play('drums',beats*.76,.15,42,30+17*level,3);
  }
  if(channel==='symphony'&&penultimate) play('timpani',0,1,48,35+23*level,3);

  // The same subject is stated and answered by the lead; companions highlight its gaps.
  const variation=phase!==3&&!opening&&!closesPhrase&&eight>=4;
  const contour=opening&&section>1&&bar===0&&feel!=='taximi'&&feel!=='lament'?form.pickup:theme;
  const ornament=variation?(features.direction>.57?1:features.direction<.44?-1:0):0;
  // Development lifts the response in sequence; the closing quarter restores the subject.
  const sequence=phase===2&&!closesPhrase&&eight>=3?1+Number(eight===5):0;
  const deformation=free?(.03+.13*draw()):0;
  const grid=form.grid[eight%2];
  const slots=last?[0,.22,.46,.70].slice(0,cadence.length):grid;
  const count=slots.length;
  let previous=config.lastPitch??(ranges[lead][0]+ranges[lead][1])/2;
  for(let i=0;i<count;i++) {
    const fraction=slots[i]??.84;
    const at=(fraction+deformation*Math.sin(Math.PI*fraction))*beats;
    const following=(slots[i+1]??(closesPhrase?.93:.98))*beats;
    const span=i===count-1?(last?beats-at:Math.max(.24,following-at)*.88):Math.max(.18,following-at)*.97;
    const index=(i+(eight%2?1:0))%contour.length;
    const step=last?cadence[i]:i===count-1&&closesPhrase?degree:degree+contour[index]+sequence+(variation&&i===2?ornament:0);
    const pitch=nearest(pitchAt(tonic,scale,step),previous,ranges[lead]);
    const glide=greek&&i===1&&(free||features.transients>.52)?(pitch>=previous?-48:36):0;
    const expression=lead==='bouzouki'&&(closesPhrase||span>1.3)?'tremolo':sustained.has(lead)?'legato':'natural';
    play(lead,at,span,pitch,49+22*level+(i===0?3:0),0,expression,glide);
    previous=pitch;
  }

  if((eight===3||eight===7||texture==='counterline'&&!opening&&eight%2===0)&&!last) {
    play(color,beats*(texture==='interlocking'?.45:.66),beats*.31,colorPitch,31+17*level,2,free?'legato':'natural');
    if(texture==='interlocking')play(color,beats*.83,beats*.16,nearest(fifth,67,[57,77]),27+16*level,2);
  } else if(texture==='underlay'&&voicing==='open'&&!last&&eight%2===0) {
    play(color,beats*.59,beats*.33,nearest(third,67,[57,77]),27+16*level,2);
  }
  return {degree,pitch:previous};
}

export function generatePhrase(before,rows,expressive=true,library=original) {
  const state={...before};
  const profile=channelVoices[state.channel];
  if(!profile) throw Error('Unknown channel');
  const features=readFeatures(rows,state.features);
  const draw=()=>random(state);
  const fresh=!state.form||state.bar===state.form.bars;
  if(fresh) {
    state.form=startForm(state,profile,features,draw,library);
    state.section++;
    state.bar=0;
  }
  const form=state.form;
  const totalBeats=sum(form.meter);
  const firstBar=state.bar;
  const notes=[], plan=[];
  let time=0;
  for(let bar=firstBar;bar<firstBar+4;bar++) {
    const progress=bar/(form.bars-1);
    const shape=progress<.7?progress/.7:(1-progress)/.3;
    const target=.26+.19*shape+.22*features.energy+.17*form.energy;
    state.dynamics=round(state.dynamics==null?target:.83*state.dynamics+.17*target);
    state.bpm=nextBpm(state.bpm,form.bpm);
    const beat=60/state.bpm, length=totalBeats*beat;
    const result=emitBar(notes,{channel:state.channel,profile,form,features,beat,length,offset:time,
      bar,section:state.section,level:state.dynamics,rows,draw,expressive,lastPitch:state.pitch,library});
    state.pitch=result.pitch;
    plan.push({degree:result.degree,bpm:state.bpm,beatGroups:form.meter,duration:round(length),break:false});
    time+=length;
  }
  state.bar+=4;
  state.phrase++;
  state.features=features;
  state.clock=round(state.clock+round(time));
  return {state,phrase:{index:before.phrase,section:state.section,stage:form.feel,mode:form.mode,
    duration:round(time),notes:notes.sort((a,b)=>a.time-b.time),theme:form.theme,lead:form.lead,plan,
    style:form.style,mood:form.mood,tonic:form.tonic,rhythm:form.rhythm,texture:form.texture,cadence:form.cadence,
    transitions:fresh?[form.feel]:[],mapping:features,sources:[...new Set(rows.map(row=>row.sha256))]}};
}
