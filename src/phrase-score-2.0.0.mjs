// SPDX-License-Identifier: AGPL-3.0-only
export const version = 'phrase-lab-2';
const major = [0,2,4,5,7,9,11], minor = [0,2,3,5,7,8,10];
const dorian = [0,2,3,5,7,9,10], hijaz = [0,1,4,5,7,8,10];
const usak = [0,2,3,5,7,8,10], rast = [0,2,4,5,7,9,10];
const modalBend={usak:{1:-29},rast:{2:-24,6:-23}};
const modes = {major,minor,dorian,hijaz,usak,rast};
const profiles = {
  ambient: {tonic:50, modes:['major','dorian','minor'], bpm:[53,75], states:['open','develop','crest','rest'],
    meters:[[1,1,1,1],[1,1,1]], leads:['piano','cello','harp'], support:['cello','harp','piano']},
  symphony: {tonic:48,modes:['minor','dorian','major'],bpm:[58,104],states:['open','develop','crest','rest'],
    meters:[[1,1,1,1],[1,1,1],[1.5,1.5]],leads:['cello','violin','horn'],support:['strings','harp','cello']},
  space: {tonic:45,modes:['dorian','minor','major'],bpm:[79,115],states:['open','develop','crest','rest'],
    meters:[[1,1,1,1],[1.5,1,1]],leads:['glass','pluck','piano'],support:['orbit','bass','drums']},
  traditional: {tonic:55,modes:['dorian','minor','major'],bpm:[55,132],states:['lament','dance','crest','rest'],
    meters:[[1,1],[1.5,1],[1.5,1,1],[1,1,1,1.5]],leads:['clarinet','violin','flogera'],support:['laouto','santouri','daouli']},
  bouzouki: {tonic:50,modes:['hijaz','usak','rast','minor'],bpm:[54,119],states:['taximi','dance','crest','rest'],
    meters:[[1,1],[1,1,1,1],[1,1,1.5,1],[1,1,1,1,0.5]],leads:['bouzouki','baglamas','tzouras'],support:['guitar','baglamas','accordion']},
};
export const channels = Object.keys(profiles);
const clamp = (x, low, high) => Math.min(high,Math.max(low,x));
const mod = (x,n) => ((x%n)+n)%n;
const pick = (xs,x) => xs[Math.min(xs.length-1,Math.floor(clamp(x,0,1)*xs.length))];
const sum = xs => xs.reduce((a,b)=>a+b,0);
const unique = xs => [...new Set(xs)];
const round = x => +x.toFixed(5);
const winds = new Set(['clarinet','flogera','horn']);
const bowed = new Set(['cello','violin','strings']);
const rolePan = {piano:-.20,harp:.28,cello:-.29,violin:.28,horn:-.16,strings:.12,clarinet:.12,
  flogera:-.27,laouto:-.23,santouri:.26,daouli:.12,bouzouki:-.06,baglamas:.37,tzouras:.25,
  guitar:-.35,accordion:.28,pluck:.18,glass:-.20,orbit:.05,drums:.04,bass:0};
const fields=['energy','brightness','transients','pulse','direction'];
// A section keeps its texture and metric grouping while the instruments develop the theme.
const arrangement={
  ambient:['solo','interlace','suspended'],
  symphony:['chamber','counterpoint','tutti'],
  space:['drift','broken','pulse'],
  traditional:['drone','antiphony','step'],
  bouzouki:['solo','strings','dance-band'],
};
const grooves={
  traditional:[[1,1],[1.5,1],[1.5,1,1],[1,1,1,1.5]],
  bouzouki:[[1,1],[1,1,1,1],[1,1,1,1.5],[1,1,1.5,1]],
};

export function createState(seed,channel) {
  if (!profiles[channel]) throw Error('Unknown channel');
  return {seed:seed>>>0,channel,phrase:0,section:0,left:0,stage:'rest',motifs:[],recent:[],
    intensity:null,tempo:null,mode:null,lastDegree:0,lastPitch:null,voices:[],lastLead:null,previousEnergy:null,texture:null,sectionMeter:null};
}
function random(state) {
  state.seed=(state.seed+0x6d2b79f5)>>>0;
  let x=state.seed;
  x=Math.imul(x^(x>>>15),x|1);x^=x+Math.imul(x^(x>>>7),x|61);
  return ((x^(x>>>14))>>>0)/4294967296;
}
function checked(rows) {
  if (!rows.length||rows.some(r=>!r.id||!/^[a-f0-9]{64}$/.test(r.sha256)||
      fields.some(key=>!Number.isFinite(r.normal?.[key])||r.normal[key]<0||r.normal[key]>1))) {
    throw Error('A phrase requires validated seismic observations');
  }
  return rows;
}
function conductor(rows) {
  const values = fields.map(field => {
    const ordered=rows.map(row=>row.normal[field]).sort((a,b)=>a-b);
    const middle=ordered[Math.floor((ordered.length-1)/2)];
    return .67*middle+.33*sum(ordered)/ordered.length;
  });
  return Object.fromEntries(fields.map((key,i)=>[key,values[i]]));
}
function chooseStage(s,p,f,draw) {
  if (!s.section) return p.states[0];
  const options = {
    [p.states[0]]: f.energy+f.transients>.78?[p.states[1],p.states[1],p.states[0]]:[p.states[0],p.states[1],'rest'],
    [p.states[1]]:f.energy+f.transients>.93?['crest',p.states[1],'crest']:[p.states[1],'rest',p.states[0]],
    crest:['rest',p.states[1],'rest'],
    rest:[p.states[0],p.states[1],p.states[0]],
  };
  return pick(options[s.stage],draw);
}
const noteAt = (tonic,scale,degree) => tonic+scale[mod(degree,7)]+12*Math.floor(degree/7);
function nearest(pitch,previous,range) {
  let best=null, cost=Infinity;
  for(let n=pitch-48;n<=pitch+48;n+=12) {
    if(n<range[0]||n>range[1]) continue;
    const d=Math.abs(n-previous);
    if(d<cost) {best=n;cost=d;}
  }
  return best??clamp(pitch,range[0],range[1]);
}
const ranges={cello:[43,70],piano:[48,84],harp:[55,84],violin:[55,84],horn:[47,72],
  clarinet:[52,87],flogera:[60,84],bouzouki:[55,83],baglamas:[62,88],tzouras:[55,79],
  strings:[45,75],guitar:[43,68],laouto:[43,70],santouri:[60,88],accordion:[48,77]};
function chordVoices(tonic,scale,degree,old) {
  const pitch=[0,2,4,6].map(step=>noteAt(tonic,scale,degree+step));
  return pitch.map((note,i)=>nearest(note,old[i]??[48,55,63,69][i],[40+i*6,63+i*5]));
}
function motif(s,f,lead,draw) {
  const archive=s.motifs.filter(entry=>s.phrase-entry.age>3);
  const recalled=archive.length>0&&draw()<.16+.29*f.pulse;
  let theme;
  if(recalled) {
    const entry=pick(archive,.62*lead.normal.brightness+.38*draw());
    const direction=f.direction>.53?1:-1;
    theme=entry.shape.map((step,i)=>i===0?0:clamp(step+direction*(i===entry.shape.length-1?2:1),-5,6));
  } else {
    const rise=pick([-2,-1,1,2],.70*lead.normal.direction+.30*draw());
    theme=[0,rise,clamp(rise+pick([-2,-1,1,2,3],.65*f.brightness+.35*draw()),-4,5),
      pick([-3,-2,-1,0,1,2],.63*f.pulse+.37*draw())];
  }
  if(s.channel==='symphony'||s.channel==='space') {
    // Recalls keep their identity after a longer gap. Nearby phrases need a distinct contour.
    const recent=s.motifs.slice(-8).map(entry=>entry.shape);
    const alternatives=[
      theme,[0,theme[1],clamp(theme[2]+2,-5,6),clamp(theme[3]-2,-5,6)],
      [0,-theme[1],theme[3],-theme[2]],
      [0,theme[3],clamp(theme[1]+3,-5,6),clamp(theme[2]-3,-5,6)],
      [0,-theme[1],clamp(-theme[2]-3,-5,6),clamp(-theme[3]+3,-5,6)],
    ];
    const distance=candidate=>Math.min(Infinity,...recent.map(prior=>
      sum(candidate.map((step,i)=>Math.abs(step-prior[i])))));
    theme=alternatives.find(candidate=>distance(candidate)>=3)??
      alternatives.reduce((best,candidate)=>distance(candidate)>distance(best)?candidate:best);
  } else if(s.recent.includes(theme.join(','))) {
    theme[2]=clamp(theme[2]+(theme[2]>=3?-3:2),-5,6);
  }
  s.recent=[...s.recent.slice(-15),theme.join(',')];
  s.motifs=[...s.motifs.slice(-47),{age:s.phrase,shape:theme}];
  return {theme,recalled};
}
function sectionChange(s,p,f,draw) {
  const stage=chooseStage(s,p,f,.66*f.energy+.34*draw());
  const requested=pick(p.modes,.58*f.brightness+.22*f.direction+.20*draw());
  s.mode=s.mode&&stage==='rest'?s.mode:requested;
  const textures=arrangement[s.channel];
  const next=pick(textures,.42*f.transients+.23*f.brightness+.35*draw());
  s.texture=next===s.texture&&draw()<.62?textures[(textures.indexOf(next)+1)%textures.length]:next;
  // Offsets and accent groups remain steady across a dance section.
  s.sectionMeter=pick(grooves[s.channel]??p.meters,.36*f.pulse+.64*draw());
  s.stage=stage;
  s.section++;
  s.left=2+Math.floor(f.pulse*3+draw()*3);
}
export function generatePhrase(before, observations, expressive=true) {
  const rows=checked(observations), p=profiles[before.channel];
  const s={...before}, f=conductor(rows), draw=()=>random(s);
  const sectionStart=s.left===0;
  if(sectionStart) sectionChange(s,p,f,draw);
  const greek=before.channel==='traditional'||before.channel==='bouzouki';
  const free=s.stage==='lament'||s.stage==='taximi';
  const silence=s.stage==='rest'&&(f.energy<.61||draw()<.32);
  const forceDance=greek&&(s.stage==='dance'||s.stage==='crest');
  const groups=free?[1,1,1,1]:s.sectionMeter;
  const beats=sum(groups);
  const voices=p.leads;
  const leadIndex=clamp(Math.floor((.52*f.brightness+.18*f.direction+.30*draw())*voices.length),0,voices.length-1);
  const lead=free||forceDance&&draw()<.55?voices[0]:voices[leadIndex];
  const responder=pick(voices.filter(instrument=>instrument!==lead),.52*f.direction+.48*draw());
  const sourceIndex=Math.floor(draw()*rows.length);
  const source=i=>rows[mod(sourceIndex+i,rows.length)];
  const {theme,recalled}=motif(s,f,source(0),draw);
  const bars=(free?3:2)+Math.floor(.42*f.pulse*4+.30*(1-f.transients)*4+.28*draw()*4);
  const scale=modes[s.mode];
  const sparse=['solo','suspended','chamber','drift','drone'].includes(s.texture);
  const dense=['interlace','tutti','pulse','step','dance-band'].includes(s.texture);
  const pose=pick(['call','taper','pickup'],.54*f.pulse+.46*draw());
  const trend=s.previousEnergy===null?0:f.energy-s.previousEnergy;
  const intensityTarget=clamp(.24+.44*f.energy+.22*trend+(s.stage==='crest'?.22:0)-(s.stage==='rest'?.19:0),.12,.93);
  const fromIntensity=s.intensity??intensityTarget*.82;
  s.intensity=.45*fromIntensity+.55*intensityTarget;
  const tempoTarget=clamp(p.bpm[0]+(p.bpm[1]-p.bpm[0])*(.24*f.pulse+.37*f.energy+.12*f.transients+
    (forceDance?.26:0)-(free?.13:0)-(silence?.06:0)),...p.bpm);
  let tempo=s.tempo??tempoTarget;
  const notes=[];
  let time=0;
  let previous=s.lastPitch??p.tonic+12;
  const plan=[], transitions=sectionStart?[s.stage]:[];
  const movement=pick([[0,3,5,4],[0,2,5,4],[0,5,3,4],[0,1,3,4]],.66*f.direction+.34*draw());
  const terminal=s.left===1||s.stage==='rest';
  for(let bar=0;bar<bars;bar++){
    const last=bar===bars-1;
    const degree=last?(terminal?0:pick([0,3,4],f.pulse)):(bar===0&&sectionStart?s.lastDegree:movement[bar%movement.length]);
    const pitchSet=chordVoices(p.tonic,scale,degree,s.voices);
    s.voices=pitchSet;s.lastDegree=degree;
    tempo+=clamp((tempoTarget-tempo)*.28,-2.8,2.8);
    const level=clamp(fromIntensity+(s.intensity-fromIntensity)*(bar+1)/bars+Math.sin(Math.PI*bar/bars)*.13,.14,.95);
    const beat=60/tempo;
    const stretch=free?.87+.20*draw()+.10*Number(last):1;
    const duration=beats*beat*stretch;
    const instrumentalBreak=silence&&(last||bar===Math.floor(bars/2))||
      !free&&sparse&&bar===bars-2&&f.transients<.50&&draw()<.47;
    plan.push({degree,bpm:round(tempo),beatGroups:groups,break:instrumentalBreak});
    if(instrumentalBreak){time+=duration;continue;}
    const strain=(bar+.5)/bars;
    function play(instrument,at,length,pitch,velocity,station,articulation='natural',ornament=0,bend=0) {
      // Draw the same performance values in both ablation modes to preserve the composition.
      const noise=draw()-.5,jitter=draw()-.5;
      const shape = free?.035:before.channel==='space'?.009:.022;
      const timing=expressive?(shape*jitter+Math.sin(strain*Math.PI)*at*.006+(last?.025:.014)*at*at/beats):0;
      const release=expressive&&articulation==='staccato'?.77:1;
      const vel=velocity+(expressive?noise*7:0);
      const timeOffset=Math.max(0,at/beats*duration+timing);
      notes.push({instrument,station:station.id,source:station.sha256,time:round(time+timeOffset),
        duration:round(Math.max(.058,Math.min(length*beat*stretch*release,duration-timeOffset+.20))),pitch,
        velocity:Math.round(clamp(vel,18,112)),pan:rolePan[instrument]??0,
        articulation:expressive?articulation:'natural',cents:expressive?round(bend+noise*(bowed.has(instrument)?7:2)):0,
        vibrato:expressive&&(bowed.has(instrument)||winds.has(instrument))?round((5+26*level)*(articulation==='legato'?1:.45)):0,
        slide:expressive?ornament:0,variant:Math.floor((noise+.5)*4)});
    }
    const thinning=Number(sparse)+Number(last&&pose==='taper');
    const noteCount=clamp(2+Math.floor(f.transients*2.7+level*1.7+Number(forceDance)+Number(dense))-thinning,1,6);
    const answer=!last&&bar>0&&(pose==='call'?bar%2===1:bar===bars-2);
    const solo=answer?responder:lead;
    const firstAt=free?.18+draw()*.32:pose==='pickup'?beats*.19:draw()<.30?.14:0;
    const space=beats-(free?.68:.24)-firstAt;
    let onset=firstAt;
    for(let i=0;i<noteCount;i++){
      const remaining=noteCount-i;
      const span=Math.max(.08,(firstAt+space-onset)/remaining);
      const length=span*(i===noteCount-1?(terminal?.79:.96):pick([.65,.93,1.09],.55*f.pulse+.45*draw()));
      const step=last&&i===noteCount-1?(terminal?0:degree):degree+
        (answer?-theme[(i+bar-1)%theme.length]:theme[(i+Math.floor(bar/2))%theme.length]);
      const leadPitch=nearest(noteAt(p.tonic,scale,step),previous,ranges[solo]??[50,84]);
      const bend=greek?(modalBend[s.mode]?.[mod(step,7)]??0):0;
      const art=free||bowed.has(solo)||winds.has(solo)?'legato':length<.5?'staccato':
        greek&&i===noteCount-1&&f.pulse>.38?'tremolo':'natural';
      const glide=greek&&(i===1||i===noteCount-1)&&f.transients>.35?
        (leadPitch>=previous?-pick([32,57,88],f.direction):pick([28,54,74],f.direction)):0;
      if(greek&&i===0&&bar>0&&f.transients>.52&&span>.33) {
        const grace=nearest(noteAt(p.tonic,scale,step+(f.direction>.5?-1:1)),leadPitch,ranges[solo]??[50,84]);
        play(solo,onset,.12,grace,43+24*level,source(0),'staccato',glide);
        onset+=.13;
      }
      play(solo,onset,Math.min(length,span*1.18),leadPitch,
        46+35*level+8*Math.sin(i/Math.max(1,noteCount-1)*Math.PI)-6*Number(last&&i===noteCount-1),source(0),art,glide,bend);
      previous=leadPitch;
      onset+=Math.max(.18,span*(i===noteCount-1?1:.86+.26*draw()));
    }
    // A living voice may end and leave a reply; winds get a phrase-end breath above.
    if(!free||bar>=Math.floor(bars/2)){
      const [a,b,c]=p.support;
      if(!greek&&before.channel!=='space'){
        const backing=a===solo&&b==='harp'?'strings':a;
        if(!sparse||bar%2===0)
          play(backing,.20,beats-.36,pitchSet[0],33+24*level,source(1),'legato');
        if(dense&&level>.39)
          play(backing,.31,beats-.55,pitchSet[2],28+21*level,source(1),'legato');
        if(b!==solo&&(answer||dense||level>.50))
          play(b,beats*(s.texture==='interlace'?.36:.66),beats*.30,pitchSet[2]+12,36+18*level,source(2),'natural');
        if(s.texture==='counterpoint'&&!last)
          play('cello',beats*.55,beats*.43,pitchSet[1]-5,34+20*level,source(2),'legato');
        if(s.stage==='crest'&&before.channel==='symphony')
          play(bar%2?'timpani':'horn',.04,beats*.63,bar%2?48:pitchSet[1],39+23*level,source(3),'natural');
        else if(s.stage==='crest'&&c!==solo)
          play(c,beats*.40,beats*.43,pitchSet[1]+12,32+15*level,source(3),'natural');
      }else if(greek){
        const bassPitch=nearest(noteAt(p.tonic,scale,degree),48,[42,58]);
        let at=0;
        for(let i=0;i<groups.length;i++){
          if(!sparse||i===0||i===groups.length-1)
            play(a,at,groups[i]*.80,i%2?bassPitch+7:bassPitch,38+level*25-i,source(1),'natural');
          if(forceDance&&i!==1&&(dense||i%2===0))
            play(c,at+.035,groups[i]*.62,before.channel==='traditional'?36:pitchSet[1],33+level*25+(i===0?7:0),source(3),'staccato');
          if(forceDance&&s.texture==='dance-band'&&groups[i]>=1)
            play('guitar',at+groups[i]*.52,groups[i]*.32,pitchSet[2],27+16*level,source(2),'staccato');
          at+=groups[i];
        }
        if(!free&&level>.39&&b!==solo)
          play(b,beats*.62,beats*.30,nearest(pitchSet[2]+12,69,[58,82]),38+19*level,source(2),'tremolo');
      }else{
        play(a,.1,beats-.18,pitchSet[1],33+24*level,source(2),'legato');
        for(let i=0;i<Math.floor(beats*2);i++){
          const bassHit=s.texture==='drift'?i===0:s.texture==='broken'?(i+bar)%3===0:i%2===0;
          if(bassHit)
            play(b,i/2,.33,pitchSet[0]-12+(i===5?12:0),43+28*level,source(1),'staccato');
          if(!sparse&&level>.29&&(i%4===0||i%4===2||dense&&f.transients>.46&&i%2))
            play(c,i/2,.16,i%4===0?36:i%4===2?39:42,42+25*level,source(3),'staccato');
        }
      }
    }
    time+=duration;
  }
  s.phrase++;s.left--;s.tempo=tempo;s.lastPitch=previous;s.previousEnergy=f.energy;s.lastLead=lead;
  return {state:s,phrase:{index:before.phrase,section:s.section,stage:s.stage,mode:s.mode,texture:s.texture,
    duration:round(time),notes:notes.sort((a,b)=>a.time-b.time),theme,recalled,lead,plan,transitions,
    mapping:f,sources:unique(rows.map(row=>row.sha256))}};
}
