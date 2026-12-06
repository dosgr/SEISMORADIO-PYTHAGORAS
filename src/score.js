// SPDX-License-Identifier: AGPL-3.0-only
// Derived from the SEISMORADIO Phase 1 harmony, voicing, motif, and arrangement rules.
export const VERSION='2.0.0';
export const STYLE = {
  ambient:{name:'Relaxing Ambient',bpm:60,tonic:50,scale:[0,2,4,5,7,9,11],
    graph:[[5,3,1,4],[4,3],[5,3],[0,1,4],[0,5],[3,1,2],[0,2]],
    roles:['piano','harp','strings','air','piano','harp','strings']},
  symphony:{name:'Cinematic Symphony',bpm:76,tonic:48,scale:[0,2,3,5,7,8,10],
    graph:[[5,3,2,6],[4,0],[6,3,5],[0,6,4],[0,5],[2,3,6],[0,2,5]],
    roles:['violin','horn','strings','cello','pizzicato','timpani','harp']},
  space:{name:'Electronic Space Music',bpm:100,tonic:45,scale:[0,2,3,5,7,9,10],
    graph:[[3,6,2],[3,0],[6,3],[0,6,4],[0,6],[3,1],[0,2,3]],
    roles:['pluck','bass','orbit','drums','glass','harp','piano']},
};
const DEFAULT={energy:.45,brightness:.5,transients:.5,pulse:.5,direction:.5};
const mod=(n,d)=>(n%d+d)%d;
const clamp=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x));
const pick=(array,x)=>array[Math.min(array.length-1,Math.floor(clamp(x)*array.length))];
function tone(style,degree) {return style.tonic+style.scale[mod(degree,7)]+12*Math.floor(degree/7);}
function matching(classes, target, lo, hi) {
  let best=lo,bestCost=Infinity;
  for(let n=lo;n<=hi;n++) if(classes.includes(mod(n,12))&&Math.abs(n-target)<bestCost) {
    best=n;bestCost=Math.abs(n-target);
  }
  return best;
}
const wrap=(note,lo,hi)=>matching([mod(note,12)],(lo+hi)/2,lo,hi);
const euclidean=(steps,hits,rotation)=>Array.from({length:steps},(_,i)=>i).filter(i=>mod((i-rotation)*hits,steps)<hits);
export function createState(seed,channel) {
  return {seed:seed>>>0,channel,bar:0,degree:0,voices:[55,60,64,69],motif:[0,2,3,-1],memory:{},arc:.3};
}
function random(state) {
  state.seed=(state.seed+0x6D2B79F5)>>>0;
  let t=state.seed;
  t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61);
  return ((t^(t>>>14))>>>0)/4294967296;
}

function voices(style,degree,extension,previous) {
  const pitch=[0,2,4,extension].map(x=>mod(tone(style,degree+x),12));
  let best=previous,score=Infinity;
  for(let rotation=0;rotation<4;rotation++) {
    for(let root=52;root<66;root++) {
      if(mod(root,12)!==pitch[rotation]) continue;
      const chord=[root];
      for(let j=1;j<4;j++) chord.push(chord[j-1]+mod(pitch[mod(rotation+j,4)]-chord[j-1],12));
      const cost=chord.reduce((sum,n,i)=>sum+Math.abs(n-previous[i]),0)+((chord[3]-69)/8)**2;
      if(cost<score) {best=chord;score=cost;}
    }
  }
  return best;
}

export function generateBar(before,rows) {
  if (!rows.length) throw Error('A score needs verified seismic data.');
  const state={...before,memory:{}}, style=STYLE[state.channel];
  const local=(slot)=>rows[slot%rows.length];
  const part=(slot)=>state.memory[local(slot).id];
  for(const row of rows) {
    const past=before.memory[row.id]||DEFAULT;
    state.memory[row.id]=Object.fromEntries(Object.keys(DEFAULT).map(key=>[key,past[key]*.65+row.normal[key]*.35]));
  }
  const {bar}=state, phase=bar%8;
  const energy=Object.values(state.memory).reduce((sum,item)=>sum+item.energy,0)/rows.length;
  const draw=random(state);
  if (phase===0) {
    state.degree=pick([0,0,3,5],.68*part(1).energy+.32*draw);
    const lead=part(state.channel==='space'?0:2);
    const up=pick([1,2,3],.65*lead.direction+.35*draw);
    const turn=pick([-2,-1,1],.72*part(4).direction+.28*random(state));
    const tail=pick([-2,-1,0,1],.75*lead.pulse+.25*random(state));
    state.motif=bar%24===0?[0,up,up+turn,tail]:[0,state.motif[1],up+turn,tail];
  } else if (phase===7) {
    state.degree=pick([3,4,4],.7*part(2).energy+.3*draw);
  } else if (bar%2===0 || state.channel==='symphony'&&phase===5) {
    state.degree=pick(style.graph[state.degree],.44*part(3).brightness+.36*part(1).direction+.2*draw);
  }
  const harmonic=state.channel==='symphony'&&state.degree===4?
    {...style,scale:[...style.scale.slice(0,6),11]}:style;
  state.voices=voices(harmonic,state.degree,part(2).brightness>.43?8:6,state.voices);
  const chord=state.voices, bass=wrap(tone(harmonic,state.degree),32,45);
  const beat=60/(style.bpm+(energy-.5)*3);
  const variation=.40+.24*Math.sin(bar*.108-1.6)+.14*Math.sin(bar*.041);
  state.arc=clamp(state.arc*.81+(.73*variation+.27*energy)*.19,.14,.86);
  const level=state.arc, notes=[];
  function note(instrument,slot,time,length,pitch,velocity,pan=null) {
    const source=local(slot);
    const groove=.026*(random(state)-.5);
    notes.push({instrument,station:source.id,time:+(Math.max(0,time+groove)*beat).toFixed(6),
      duration:+(length*beat).toFixed(6),pitch,velocity:Math.round(clamp(velocity+7*(part(slot).energy-.5),18,115)),pan});
  }
  function lead(motifIndex, index, range, center) {
    const scale=harmonic.scale.map(n=>mod(n+style.tonic,12));
    const classes=index===0||phase===7 ? chord.map(n=>mod(n,12)) : scale;
    return matching(classes,center+2*state.motif[mod(motifIndex,4)]+(draw>.76?2:0),...range);
  }
  if (state.channel==='ambient') {
    if (bar%2===0) {
      note('strings',2,0,7.8,bass+12,39+15*level);
      for (let i=0;i<3;i++) note('air',3,.11*i,7.8,chord[i],38+18*level,.13*(i-1));
    }
    const cells=[[0,1.52,2.77],[.28,2.30],[0,1.09,2.79],[.14,1.94,3.10]];
    cells[bar%4].forEach((time,i)=>note('piano',0,time,Math.min(2.8,4-time),
      lead(i+phase,i,[59,84],68),51+23*level-i*5));
    if (part(1).transients>.43||bar%4===2) {
      for(let i=0;i<2+Math.floor(part(1).brightness*2);i++)
        note('harp',1,1.76+i*.41,2.4,chord[(2+i)%4]+12,38+20*level-i*3);
    }
    if (bar%8===5&&rows.length>4) note('piano',4,2.6,2,wrap(chord[1],55,67),40+12*level,.2);
    if (bar%8===6&&rows.length>5) note('harp',5,3.1,2,chord[3]+12,37+16*level,.28);
    if (bar%4===1&&rows.length>6) note('strings',6,.18,4.2,chord[2],33+16*level,.26);
  } else if (state.channel==='symphony') {
    note('cello',3,0,3.86,bass+12,54+28*level);
    chord.forEach((pitch,i)=>note('strings',2,i*.047,4.05-i*.047,pitch,42+25*level));
    const slow=[[0,1.54,2.55],[.52,1.52,2.31],[0,1.5,2.94],[0,2.85]];
    const cells=slow[bar%4];
    const instrument=phase%4>=2?'violin':'horn', slot=instrument==='horn'?1:0;
    cells.forEach((time,i)=>{
      const key=lead(i+phase,i,instrument==='horn'?[55,75]:[61,83],instrument==='horn'?64:72);
      const duration=((cells[i+1]??4)-time)*.94;
      note(instrument,slot,time,duration,key,57+32*level-i*4);
      if (level>.55&&i===0) note(slot===1?'violin':'horn',1-slot,time,duration,wrap(key,slot===1?70:52,slot===1?82:64),49+23*level);
    });
    if (level>.35) [0,.8,1.55,2.06,2.8,3.55].forEach((time,i)=>{
      if(i!==5||part(4).transients>.46) note('pizzicato',4,time,.3,wrap(chord[(i+bar%2)%3],46,62),44+30*level+(i===0?8:0));
    });
    if ((phase===0||phase===4)&&level>.34) note('timpani',5,0,2.9,wrap(bass,41,54),56+26*level);
    if (bar%4===2) chord.forEach((key,i)=>note('harp',6,1+i*.36,2.25,key+12,51-i*4));
  } else {
    chord.forEach((key,i)=>note('orbit',2,.052*i,4.14,key,45+27*level,.22*(i-1.5)));
    for (const step of euclidean(8,3+Math.floor(part(1).energy*2),0))
      note('bass',1,.5*step,.39+part(1).pulse*.14,bass+(step===7&&draw>.5?12:0),69+20*level);
    const pattern=euclidean(16,3+Math.floor(4*part(0).transients+3*level),Math.floor(part(0).direction*3));
    pattern.forEach((step,i)=>{
      const key=wrap(chord[mod(i+phase+state.motif[i%4],4)],67,86);
      const time=step*.25+mod(step,2)*.027;
      note('pluck',0,time,.4,key,61+17*level-i%3*6);
      if (i%2===0) {
        note('echo',0,time+.75,.32,key,38+10*level,-.68);
        note('echo',0,time+1.50,.26,key,25+8*level,.68);
      }
    });
    if (level>.28) {
      for(const here of level>.46?[0,1,2,3]:[0,2]) note('drums',3,here,.4,36,73+24*level);
      for(const here of [1,3]) note('drums',3,here+.014,.32,39,62+18*level);
      euclidean(16,6+Math.floor(5*part(3).brightness),2).forEach(i=>
        note('drums',3,i*.25+mod(i,2)*.029,.13,i===14?46:42,41+18*level));
    }
    if (phase===0||phase===3||phase===5) [0,1.52,2.5].forEach((time,i)=>
      note('glass',4,time,.92+part(4).brightness*.3,lead(i+phase,i,[69,86],76),52+14*level));
    if (phase===2||phase===6) {
      note('harp',5,2.38,1.42,chord[3]+12,43+14*level);
      note('piano',6,1.32,2.1,chord[2]+12,44+14*level);
    }
  }
  const generated={index:bar,degree:state.degree,voices:[...chord],motif:[...state.motif],
    bpm:60/beat,duration:4*beat,notes:notes.sort((a,b)=>a.time-b.time)};
  return {state:{...state,bar:bar+1},bar:generated};
}
