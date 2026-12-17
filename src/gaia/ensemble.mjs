// SPDX-License-Identifier: AGPL-3.0-only
// GAIA source layers are scheduled from their own score events.
const casts=['f1','f2','m2','m5','m1','f7 m3','f1 f3 f7','f1 f2 f3 f7','m1 m2 m3 m5','f1 f2 m2 m1','m3 m1','f3 m5','f1 f7 m1 m2 m3','f3 m2','f2 m5','f7']
const calls=[
 [[310,670,190],.19,2,.34],[[470,865,740,340],.76,1,.045],[[280,485,540,435,310],2.7,1,.04],
 [[61,122,89,52],1.85,2,.78],[[120,162,94,64],1.16,2,.67],[[310,620,890,380],1.4,1,.32],
 [[420,1210,880,560],1.36,1,.33],[[97,154,230,110],3.7,1,.018],[[4300,8900,3300],.14,4,.02],
 [[116,214,105],.22,3,.43],[[5500,6120,5900],1.65,2,.66],[[4550,4650,4500],.084,6,.06]]
const songs=[
 [[2100,2830,1520,3410],.19,5],[[3480,4950,3730],.091,9],[[940,1920,850],.32,3],
 [[397,474,426,385],.67,2],[[1390,2090,1730,1060],.37,3],[[2980,4110,3390,4500],.14,5],
 [[380,476,425,390],.44,3],[[3540,4100,5650],.125,5],[[740,620],.36,2],
 [[2100,3590,1920],.17,4],[[1770,2870,3820,2420],.157,7]]
const landscapes=[
// filter, bandwidth Q, characteristic period, floor, intensity
 [4900,.55,.09,.69,.055],[3200,.4,.06,.75,.115],[168,.58,4,.18,.27],[72,1.3,5,.015,.43],
 [410,.53,8,.35,.102],[720,.45,5,.1,.132],[970,.38,6,.12,.19],[510,1.8,4,.21,.066],
 [350,2.1,3,.27,.15],[1300,.61,.66,.54,.11],[2600,1.3,.27,.35,.083],[1880,.48,2,.81,.145],
 [3750,1.35,2,.15,.058],[6500,4,.074,.25,.084],[1750,.73,7,.16,.098],[5400,7,.21,.12,.059],
 [3020,.7,.33,.41,.109],[274,3.8,6,.17,.138]]
const fields=new Map()
export async function prepare(c,profile,clips){
 const tasks=[]
 if(clips)for(const id of clips)if(!fields.has(id))tasks.push(fetch(new URL('field/'+id+'.wav',import.meta.url)).then(r=>r.arrayBuffer()).then(b=>c.decodeAudioData(b)).then(b=>fields.set(id,b)))
 if(profile.id==='gaia-christmas-symphony')profile={...profile,group:'voices',i:9}
 if(['voices','grand'].includes(profile.group)){
  roots??=await fetch(url('roots.json')).then(r=>r.json())
  for(const name of casts[profile.group==='grand'?9:profile.i].split(' '))for(const vowel of 'aou')tasks.push(load(c,name+'-'+vowel))
 }
 await Promise.all(tasks)
}
const url=p=>new URL('voices/'+p,import.meta.url)
let roots,noise
const cache=new Map()
async function load(c,id){
 if(!cache.has(id)){
  const request=fetch(url(id+'.wav')).then(r=>r.arrayBuffer()).then(b=>c.decodeAudioData(b))
  cache.set(id,request);request.catch(()=>cache.delete(id))
 }
 return cache.get(id)
}
export async function play(a,frame,profile,levels,valid){
 const c=a.context,layer=a.layer,{start,end,phrase,before}=frame
 const notes=phrase.notes.filter(n=>Number.isFinite(n.pitch)&&n.instrument!=='drums'&&!n.cue)
 if(!notes.length||!valid())return
 if(profile.id==='gaia-christmas-symphony'){
   if(phrase.index%4===0)return
   profile={...profile,group:'voices',i:9}
 }
 const index=profile.i,mixed=profile.group==='grand',turn=before.phrase||0
 let seed=(parseInt(frame.inputs[0].sha256.slice(0,8),16)^turn^(index*373))>>>0
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const intensity=.56+Math.min(.62,notes[0].velocity/140)
 function send(node,t,len,volume,kind,pan=0,attack=.04,filter=null){
  if(t<c.currentTime-.05||len<.035||!valid())return
  t=Math.max(t,c.currentTime+.006)
  const g=c.createGain(),p=c.createStereoPanner()
  p.pan.value=pan
  g.gain.setValueAtTime(0,t)
  g.gain.linearRampToValueAtTime(volume*intensity,t+Math.min(len*.35,attack))
  g.gain.setValueAtTime(volume*intensity,t+len*.63)
  g.gain.linearRampToValueAtTime(0,t+len)
  ;(filter?node.connect(filter):node).connect(g).connect(p).connect(levels.bus(kind))
  layer.nodes.add(node);node.onended=()=>{layer.nodes.delete(node);p.disconnect()}
  node.start(t);node.stop(t+len)
 }
 function call(bird,i,t){
  const [curve,len,count,rough= i===2?.37:.012]=(bird?songs:calls)[i]
  const pitch=.948+rand()*.094,side=rand()-.5
  for(let n=0;n<count&&t<end-.05;n++){
   const osc=c.createOscillator(),d=len*(.93+.15*rand())
   if(rough>.1)osc.setPeriodicWave(c.createPeriodicWave(new Float32Array(10),Float32Array.from({length:10},(_,k)=>k===1?1:k?rough/Math.sqrt(k):0)))
   const scale=pitch*(bird&&i===8?1:1+rand()*.08)
   const contour=bird&&i===8?[curve[n],curve[n]*.98]:curve
   osc.frequency.setValueCurveAtTime(Float32Array.from(contour,v=>v*scale),t,d)
   if(rough>.1||!bird&&i===6){
    const lfo=c.createOscillator(),g=c.createGain();lfo.frequency.value=i===10?61:14;g.gain.value=rough*122
    lfo.connect(g).connect(osc.detune);lfo.start(t);lfo.stop(t+d)
   }
   send(osc,t,d,(bird?.047:.079)*(1-rand()*.23),bird?'birds':'animals',side,.025)
   t+=d*(1.17+rand()*.43)
  }
 }
 function bed(i){
  if(!noise){noise=c.createBuffer(1,c.sampleRate*4,c.sampleRate);const data=noise.getChannelData(0);for(let n=0;n<data.length;n++)data[n]=rand()*2-1}
  const [hz,q,period,min,amp]=landscapes[i],source=c.createBufferSource(),filter=c.createBiquadFilter(),mod=c.createGain()
  source.buffer=noise;source.loop=true;filter.type='bandpass';filter.Q.value=q
  for(let t=start;t<end+period;t+=period){
   filter.frequency.linearRampToValueAtTime(hz*(.75+rand()*.5),t)
   mod.gain.linearRampToValueAtTime(min,t);mod.gain.linearRampToValueAtTime(.65+rand()*.35,t+period*(i===3?.07:.44))
  }
  source.connect(filter).connect(mod).connect(levels.bus('nature'))
  mod.gain.cancelScheduledValues(end);mod.gain.linearRampToValueAtTime(0,end+.06)
  const env=c.createGain();mod.disconnect();mod.connect(env).connect(levels.bus('nature'))
  env.gain.setValueAtTime(0,start);env.gain.linearRampToValueAtTime(amp*intensity,start+.3)
  layer.nodes.add(source);source.onended=()=>{layer.nodes.delete(source);env.disconnect()};source.start(start);source.stop(end+.07)
 }
 const sample=fields.get(phrase.clip)
 if(sample){
  const dog=profile.group==='animals'||profile.group==='birds',cue=phrase.notes.find(n=>n.instrument==='call')
  let t=start+(dog?cue?.time??.01:.01)
  while(t<end-.08){
   const node=c.createBufferSource();node.buffer=sample
   node.playbackRate.value=.965+rand()*.07
   const d=Math.min(end-t,sample.duration/node.playbackRate.value)
   send(node,t,d,dog?.17:mixed?.078:.19,mixed?'nature':profile.group,rand()*.45-.225,dog?.018:.31)
   if(dog||d<1.2)break
   t+=d*.76
  }
 }else{
  if(profile.group==='nature'||mixed)bed(mixed?5:index)
 }
 if(!sample||mixed){
  for(const cue of phrase.notes.filter(n=>n.instrument==='call'))call(cue.bird,cue.species,start+cue.time)
 }
 if(!mixed&&profile.group!=='voices')return
 roots??=await fetch(url('roots.json')).then(r=>r.json())
 const cast=casts[mixed?9:index].split(' ')
 const lines=phrase.notes.filter(n=>n.instrument==='voices')
 let next=0,j=0
 const jobs=[]
 for(const n of lines.length?lines:notes){
  if(n.time<next-.001)continue
  next=n.time+(index===13?.55:index===15?1.9:1.04)
  for(const [k,singer] of cast.entries()){
   const chord=[n,...notes.filter(x=>x.role!=='lead'&&x.time<=n.time+.025&&x.time+x.duration>n.time)]
   const tone=index===10&&k===1?notes[0]:chord[k%chord.length]||n
   const target=({f1:76,f2:66,f3:73,f7:70,m1:45,m2:61,m3:58,m5:51})[singer]
   let pitch=tone.pitch+(tone.cents||0)/100
   pitch+=12*Math.round((target-pitch)/12)
   const vowel='aou'[(j+turn+k)%3],id=singer+'-'+vowel
   const gate=next-n.time+.145,rate=2**((pitch-roots[id])/12),t=start+n.time+.023*k,pan=(k-(cast.length-1)/2)*.28
   jobs.push(load(c,id).then(buffer=>{
    if(!valid())return
    const node=c.createBufferSource();node.buffer=buffer;node.playbackRate.value=rate
    const dur=Math.min(buffer.duration/rate,Math.max(.7,n.duration+.45),gate)
    node.detune.setValueAtTime(-16,t);node.detune.linearRampToValueAtTime(0,t+.09)
    for(let b=.13;b<dur;b+=.042)node.detune.linearRampToValueAtTime((index===13?21:8)*Math.sin(b*(32+k)),t+b)
    send(node,t,dur,(phrase.lyric?.073:.21)/Math.sqrt(cast.length),'voices',pan,.12)
   }))
  }
  j++
 }
 await Promise.all(jobs)
}
