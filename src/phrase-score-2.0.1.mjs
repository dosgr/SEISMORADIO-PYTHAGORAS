// SPDX-License-Identifier: AGPL-3.0-only
export const version='section-score-2.0.1';

const modes={
  major:[0,2,4,5,7,9,11], minor:[0,2,3,5,7,8,10], dorian:[0,2,3,5,7,9,10],
  hijaz:[0,1,4,5,7,8,10], usak:[0,2,3,5,7,8,10], rast:[0,2,4,5,7,9,10],
};
const modesBend={usak:{1:-29},rast:{2:-24,6:-23}};
const four=[1,1,1,1], seven=[1.5,1,1], nine=[1,1,1,1.5];
const profiles={
  ambient:{tonic:50,bpm:[55,70],meters:[four],modes:['major','dorian','minor'],
    leads:['piano','harp'],bed:'strings',bass:'cello',color:'harp',alternate:'piano',
    progressions:[[0,5,3,4],[0,2,3,4],[0,3,5,4]]},
  symphony:{tonic:48,bpm:[66,90],meters:[four,[1,1,1]],modes:['minor','dorian','major'],
    leads:['cello','violin','horn'],bed:'strings',bass:'cello',color:'violin',alternate:'harp',
    progressions:[[0,5,3,4],[0,3,1,4],[0,2,5,4]]},
  space:{tonic:45,bpm:[84,110],meters:[four,seven],modes:['dorian','minor','major'],
    leads:['glass','pluck'],bed:'orbit',bass:'bass',color:'piano',alternate:'pluck',
    progressions:[[0,5,3,4],[0,6,3,4],[0,3,5,4]]},
  traditional:{tonic:55,bpm:[58,95],meters:[four,seven,nine],modes:['minor','dorian','major'],
    leads:['clarinet'],bed:'violin',bass:'laouto',color:'santouri',alternate:'flogera',
    progressions:[[0,0,3,4],[0,6,3,0],[0,3,4,0]]},
  bouzouki:{tonic:50,bpm:[55,97],meters:[four,nine,[1,1,1.5,1]],modes:['hijaz','usak','rast','minor'],
    leads:['bouzouki'],bed:'accordion',bass:'guitar',color:'baglamas',alternate:'tzouras',
    progressions:[[0,0,3,0],[0,1,3,0],[0,3,4,0]]},
};
export const channels=Object.keys(profiles);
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
const pitchAt=(tonic,scale,degree)=>tonic+scale[mod(degree,7)]+12*Math.floor(degree/7);

export function createState(seed,channel) {
  if(!Object.hasOwn(profiles,channel)) throw Error('Unknown channel');
  return {seed:seed>>>0,channel,phrase:0,section:0,form:null,bar:0,bpm:null,pitch:null,dynamics:null,features:null};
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

function startForm(state,profile,features,draw) {
  const previous=state.form;
  const greek=profile.leads.length===1;
  const free=greek&&(state.section===0||state.section%3===0);
  const feel=free?(state.channel==='bouzouki'?'taximi':'lament'):greek?'dance':'measured';
  const meter=free?four:pick(profile.meters,.55*features.pulse+.45*draw());
  const mode=pick(profile.modes,.62*features.brightness+.38*draw());
  const lead=pick(profile.leads,.50*features.brightness+.50*draw());
  const color=profile.color===lead?profile.alternate:profile.color;
  const targetBpm=clamp(profile.bpm[0]+(profile.bpm[1]-profile.bpm[0])*
    (.20+.34*features.energy+.23*features.pulse+(feel==='dance'?.15:0)-(free?.13:0)),...profile.bpm);
  const barSeconds=sum(meter)*60/targetBpm;
  const targetSeconds=151+68*draw()+34*(1-features.transients);
  const bars=Math.max(16,Math.round(targetSeconds/(8*barSeconds))*8);
  const direction=features.direction>.49?1:-1;
  const interval=pick([1,2,3],.60*features.brightness+.40*draw());
  const answer=pick([-2,-1,1,2],.54*features.pulse+.46*draw());
  const theme=[0,direction*interval,direction*interval+answer,direction];
  return {bars,meter,mode,lead,color,bpm:round(targetBpm),feel,theme,
    pickup:previous?.theme??theme,
    progression:pick(profile.progressions,.58*features.direction+.42*draw())};
}

function emitBar(notes,config) {
  const {channel,profile,form,features,beat,length,offset,bar,section,level,rows,draw,expressive}=config;
  const {meter,mode,lead,color,feel,theme,progression}=form;
  const tonic=profile.tonic, scale=modes[mode], beats=sum(meter);
  const greek=feel!=='measured', free=feel==='taximi'||feel==='lament';
  const last=bar===form.bars-1, penultimate=bar===form.bars-2;
  const eight=bar%8;
  const phase=Math.floor(4*bar/form.bars);
  const degree=last?0:penultimate?progression[3]:phase===2&&eight===5?progression[1]:progression[Math.floor(eight/2)];
  const rootPitch=pitchAt(tonic,scale,degree);
  const third=pitchAt(tonic,scale,degree+2);
  const fifth=pitchAt(tonic,scale,degree+4);
  const colorPitch=nearest(last?fifth:third,65,[57,77]);
  const slot=(section+Math.floor(bar/8))%rows.length;
  const getRow=role=>rows[(slot+role)%rows.length];
  const pitchBend=pitch=>modesBend[mode]?.[scale.indexOf(mod(pitch-tonic,12))]??0;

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
  const bedPitch=nearest(bar<2||last||free?tonic:fifth,channel==='space'?53:58,[45,67]);
  play(profile.bed,0,beats+.15,bedPitch,25+14*level,2,'legato');
  if(channel==='symphony'||channel==='space') {
    play(profile.bed,.12,beats-.05,nearest(third,64,[55,74]),23+13*level,2,'legato');
  }

  const bass=profile.bass===lead?'strings':profile.bass;
  const bassRegister=channel==='space'?38:49;
  if(greek||channel==='space') {
    let at=0;
    for(const [index,group] of meter.entries()) {
      if(!free||index===0||index===2) {
        const pitch=nearest(index%2?fifth:rootPitch,bassRegister,[33,59]);
        play(bass,at,group*(free?.91:.75),pitch,32+18*level+(index===0?5:0),1);
      }
      at+=group;
    }
  } else {
    play(bass,0,beats-.1,nearest(rootPitch,48,[40,55]),30+19*level,1,'legato');
  }

  const cadence=eight===7, opening=bar<4;
  const accents=!free&&!opening&&level>.44;
  if(accents&&channel==='traditional') play('daouli',0,.46,36,32+21*level,3,'staccato');
  if(accents&&channel==='space') {
    play('drums',0,.3,36,42+18*level,3);
    play('drums',beats*.50,.23,39,35+18*level,3);
    if(features.transients>.47) play('drums',beats*.76,.15,42,30+17*level,3);
  }
  if(channel==='symphony'&&penultimate) play('timpani',0,1,48,35+23*level,3);

  // The same subject is stated and answered by the lead; companions highlight its gaps.
  const variation=phase!==3&&!opening&&!cadence&&eight>=4;
  const contour=opening&&section>1&&bar===0&&feel!=='taximi'&&feel!=='lament'?form.pickup:theme;
  const ornament=variation?(features.direction>.57?1:features.direction<.44?-1:0):0;
  // Development lifts the response in sequence; the closing quarter restores the subject.
  const sequence=phase===2&&!cadence&&eight>=3?1+Number(eight===5):0;
  const deformation=free?(.03+.13*draw()):0;
  const slots=free
    ?[[.07,.23,.47,.72],[0,.32,.60],[.12,.28,.48,.74],[0,.24,.63],
      [.06,.30,.48,.71],[0,.34,.65],[.07,.24,.51,.73],[.02,.37,.62]][eight]
    :eight%2===0?[0,.25,.52,.76]:[0,.36,.67];
  const count=last?3:variation&&features.transients>.62&&!free?4:slots.length;
  let previous=config.lastPitch??(ranges[lead][0]+ranges[lead][1])/2;
  for(let i=0;i<count;i++) {
    const fraction=slots[i]??.84;
    const at=(fraction+deformation*Math.sin(Math.PI*fraction))*beats;
    const following=(slots[i+1]??(cadence?.93:.98))*beats;
    const span=i===count-1?(last?beats-at:Math.max(.24,following-at)*.88):Math.max(.18,following-at)*.97;
    const index=(i+(eight%2?1:0))%contour.length;
    const step=i===count-1&&cadence?(last?0:degree):degree+contour[index]+sequence+(variation&&i===2?ornament:0);
    const pitch=nearest(pitchAt(tonic,scale,step),previous,ranges[lead]);
    const glide=greek&&i===1&&(free||features.transients>.52)?(pitch>=previous?-48:36):0;
    const expression=lead==='bouzouki'&&(cadence||span>1.3)?'tremolo':sustained.has(lead)?'legato':'natural';
    play(lead,at,span,pitch,49+22*level+(i===0?3:0),0,expression,glide);
    previous=pitch;
  }

  if((eight===3||eight===7||!opening&&level>.58&&eight%2===0)&&!last) {
    play(color,beats*.66,beats*.31,colorPitch,31+17*level,2,free?'legato':'natural');
  }
  return {degree,pitch:previous};
}

export function generatePhrase(before,rows,expressive=true) {
  const state={...before};
  const profile=profiles[state.channel];
  if(!profile) throw Error('Unknown channel');
  const features=readFeatures(rows,state.features);
  const draw=()=>random(state);
  const fresh=!state.form||state.bar===state.form.bars;
  if(fresh) {
    state.form=startForm(state,profile,features,draw);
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
    const target=.31+.23*shape+.25*features.energy;
    state.dynamics=round(state.dynamics==null?target:.83*state.dynamics+.17*target);
    state.bpm=round(state.bpm==null?form.bpm:state.bpm+clamp((form.bpm-state.bpm)*.24,-1.15,1.15));
    const beat=60/state.bpm, length=totalBeats*beat;
    const result=emitBar(notes,{channel:state.channel,profile,form,features,beat,length,offset:time,
      bar,section:state.section,level:state.dynamics,rows,draw,expressive,lastPitch:state.pitch});
    state.pitch=result.pitch;
    plan.push({degree:result.degree,bpm:state.bpm,beatGroups:form.meter,duration:round(length),break:false});
    time+=length;
  }
  state.bar+=4;
  state.phrase++;
  state.features=features;
  return {state,phrase:{index:before.phrase,section:state.section,stage:form.feel,mode:form.mode,
    duration:round(time),notes:notes.sort((a,b)=>a.time-b.time),theme:form.theme,lead:form.lead,plan,
    transitions:fresh?[form.feel]:[],mapping:features,sources:[...new Set(rows.map(row=>row.sha256))]}};
}
