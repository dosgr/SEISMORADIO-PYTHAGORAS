// SPDX-License-Identifier: AGPL-3.0-only
import {gate} from '../genesis/optional.mjs'
import {arrange} from '../genesis/overlay.mjs'
import {lease} from '../genesis/pool.mjs'
import {normalize} from '../genesis/master.mjs'
import {phraseVoice} from '../genesis/articulation.mjs'
import {EarthAudio} from '../gaia/player.mjs'
import {lineParts} from '../gaia/lyrics.mjs'
import {field} from '../gaia/score.mjs'
import * as ensemble from '../gaia/ensemble.mjs'
import {resonators} from '../orchestra/orchestra-catalog.mjs'
import {plan} from './score.mjs'
const decoded=new Map()
let used=0
async function sample(c,url,signal){
 const key=c.sampleRate+':'+url.href
 if(decoded.has(key))return decoded.get(key)
 const r=await fetch(url,{signal})
 if(!r.ok)throw Error(url.pathname)
 const b=await c.decodeAudioData(await r.arrayBuffer())
 signal.throwIfAborted()
 if(!decoded.has(key)){
  decoded.set(key,b);used+=b.length*b.numberOfChannels*4
  while(used>24*1024*1024){
   const [k,v]=decoded.entries().next().value
   decoded.delete(k);used-=v.length*v.numberOfChannels*4
  }
 }
 return b
}
export async function samples(c,s,signal){
 const banks=await Promise.all(['lab-bank','bank'].map(async name=>{
  const root=new URL('../../assets/'+name+'/',import.meta.url)
  return {root,index:await (await fetch(new URL('index.json',root),{signal})).json()}
 }))
 const out=new Map(),jobs=[]
 for(const name of new Set(s.parts)){
  if(resonators[name])continue
  const {root,index}=banks.find(b=>b.index[name]?.length)
  const list=index[name].filter((x,i,a)=>s.meta.q||!a.slice(0,i).some(y=>y.root===x.root)).map(x=>({...x}))
  out.set(name,list)
  for(const entry of list)jobs.push(async()=>{
   entry.buffer=await sample(c,new URL(entry.file,root),signal)
  })
 }
 async function load(){while(jobs.length){signal.throwIfAborted();await jobs.pop()()}}
 await Promise.all([load(),load(),load(),load(),load(),s.p&&ensemble.prepare(c,s.p,field[s.p.id])])
 return out
}
import {isIris,get,cast} from '../genesis/select.mjs'
export async function voices(c,s,signal,progress=()=>{}){
 if(!s.vocal)return
 signal.throwIfAborted()
 const singer=s.meta.singer??get('singer')
 const worker=lease(new URL(singer==='chiaki'?'../genesis/chiaki.mjs':isIris(singer)?'../genesis/worker.mjs':s.meta.edition===4||/^h[fm]/.test(singer)?'./phoni.mjs':'../gaia/neural/singer.mjs',import.meta.url))
 let fail
 const cancel=()=>{worker.terminate();fail?.(Error('Cancelled'))}
 signal.addEventListener('abort',cancel,{once:true})
 const order=[...new Set(s.frames.slice(s.voiceAt||0).map(f=>f.line).filter(i=>i>=0))]
 s.clips={}
 try{
  let done=0
  for(const i of order){
   const stack=[]
   for(const part of cast(lineParts(s.vocal.lines[i]),s.meta.q,singer)){
    const {pcm,rate}=await new Promise((ok,no)=>{
     fail=no;worker.onerror=e=>no(Error(e.message))
     worker.onmessage=({data})=>data.error?no(Error(data.error)):ok(data)
     worker.postMessage({...part,id:i})
    })
    if(!pcm.some(x=>Math.abs(x)>.002)||pcm.some(x=>!Number.isFinite(x)))throw Error('Invalid vocal audio')
    const buffer=c.createBuffer(1,pcm.length,rate);buffer.copyToChannel(pcm,0);buffer.beats=part.syllables.map(x=>x.beats);buffer.scoredAt=s.originSpeed||s.meta.speed||1;stack.push(buffer)
   }
   if(s.meta.edition===4){
    const limit=Math.min(...s.frames.filter(f=>f.line===i).map(f=>f.duration-.17))
    ;(s.timing??=[]).push({i,limit,seconds:stack.map(x=>x.duration)})
   }
   s.clips[i]=stack;progress({done:++done,n:order.length,ready:done===order.length})
  }
 }finally{worker.park();signal.removeEventListener('abort',cancel)}
}
export function mixer(audio,s,layer,levels={}){
 const c=audio.context,buses={},compress=c.createDynamicsCompressor()
 const eq=c.createBiquadFilter();eq.type='highpass';eq.frequency.value=s.rock?41:29
 compress.threshold.value=s.rock?-18:s.calm?-10:-13;compress.ratio.value=s.rock?3:1.55;compress.attack.value=.027;compress.release.value=.28
 eq.connect(compress).connect(layer.dry)
 function bus(k){
  if(!buses[k]){
   const g=c.createGain();g.connect(eq);buses[k]=g
   if(k==='songs'||k==='voices'){
    const send=c.createGain();send.gain.value=.29;g.connect(send).connect(layer.wet)
   }
  }
  buses[k].gain.setTargetAtTime((levels[k]??1)*({songs:.84,music:1.34,voices:.77,nature:.59,animals:.76,birds:.66}[k]??1),c.currentTime,.034)
  return buses[k]
 }
 const reverb=c.createGain();reverb.gain.value=s.rock?.44:s.calm?1.32:.93;reverb.connect(layer.wet)
 const band={nodes:layer.nodes,dry:bus('music'),wet:reverb}
 let drive
 if(s.rock){
  const cur=c.createWaveShaper();cur.curve=Float32Array.from({length:2049},(_,i)=>.27*Math.tanh((i/1024-1)*11))
  cur.connect(band.dry);drive={...band,dry:cur}
 }
 return {bus,band,drive,levels,buses}
}
export function playNote(audio,n,start,mix){
 if(n.cue)return
 EarthAudio.prototype.note.call(audio,n,start,n.instrument==='guitar'&&mix.drive||mix.band)
}
export async function extra(audio,s,frame,mix,valid){
 const {phrase,start}=frame,c=audio.context,layer=audio.layer
 const clips=s.clips?.[phrase.line]||[]
 for(const [i,raw] of clips.entries()){
  const buffer=phraseVoice(c,raw,s.meta.speed||1,phrase.duration-.14)
  const source=c.createBufferSource(),gain=c.createGain(),pan=c.createStereoPanner()
  const t=start+.055+i*.013,len=Math.min(buffer.duration,phrase.duration-.14)
  source.buffer=buffer
  gain.gain.setValueAtTime(.00001,t)
  gain.gain.linearRampToValueAtTime(.94/Math.sqrt(clips.length),t+.024)
  gain.gain.setTargetAtTime(.00001,t+len-.09,.019)
  pan.pan.value=clips.length===1?0:(i/(clips.length-1)-.5)*.81
  source.connect(gain).connect(pan).connect(audio.offline?mix.bus('songs'):gate(audio,mix.bus('songs')))
  layer.nodes.add(source);source.onended=()=>{layer.nodes.delete(source);pan.disconnect()}
  source.start(t);source.stop(t+len)
 }
 if(s.p&&s.p.group!=='songs')await ensemble.play(audio,frame,s.p,mix,valid)
}
export function frame(s,f,start){
 return {algorithm:'harmonia-4',before:{phrase:f.index,channel:f.genre},after:{phrase:f.index+1,channel:f.genre},start,end:start+f.duration,inputs:s.meta.rows,records:s.meta.rows,phrase:f}
}
export async function render(meta,signal,report=()=>{},legacy=false){
 const s=plan(meta),rate=meta.q>2?44100:24000,c=new OfflineAudioContext(2,Math.round(rate*s.length),rate)
 const audio=new EarthAudio(()=>{});audio.context=c;audio.offline=true;audio.initialSeed=meta.seed
 audio.input=c.createGain();audio.input.gain.value=.86
 const high=c.createBiquadFilter();high.type='highpass';high.frequency.value=26;high.Q.value=.7
 audio.input.connect(high).connect(c.destination)
 audio.room=c.createConvolver();audio.room.normalize=false
 audio.room.buffer=await c.decodeAudioData(await (await fetch(new URL('../../assets/lab-bank/room.wav',import.meta.url),{signal})).arrayBuffer())
 const wet=c.createGain();wet.gain.value=.18;audio.room.connect(wet).connect(audio.input)
 const layer=audio.layer={dry:c.createGain(),wet:c.createGain(),nodes:new Set()}
 layer.dry.connect(audio.input);layer.wet.connect(audio.room)
 const mix=mixer(audio,s,layer)
 if(legacy){
  const atlas=await import('../orchestra/atlas.mjs')
  let state=atlas.createState(meta.seed,meta.id,meta.program),offset=0
  audio.bank=await audio.loadBank(meta.id,signal);s.frames=[]
  while(offset<meta.seconds){
   const v=atlas.generatePhrase(state,meta.rows);s.frames.push({...v.phrase,offset});state=v.state;offset+=v.phrase.duration
  }
 }else{
  audio.bank=await samples(c,s,signal)
  if(meta.aiEnabled===true){
   s.meta.singer=meta.singer
   if(!s.vocal)arrange(s,meta.overlayLang||'el')
   await voices(c,s,signal,report)
  }
 }
 let result,edge=18
 for(const f of s.frames){
  if(f.offset>=edge){
   const paused=c.suspend(f.offset-.35)
   if(!result)result=c.startRendering()
   else await c.resume()
   await paused
   edge=f.offset+18
   report({seconds:f.offset,total:s.length})
  }
  signal.throwIfAborted()
  const start=f.offset+.01
  for(const n of f.notes){
   layer.nodes.clear() // Offline scheduling has no simultaneous live-node budget
   if(legacy)audio.note(n,start+n.time,layer)
   else playNote(audio,n,start+n.time,mix)
  }
  if(!legacy)await extra(audio,s,frame(s,f,start),mix,()=>true)
 }
 if(result)await c.resume()
 const buffer=await (result||c.startRendering())
 signal.throwIfAborted()
 normalize(buffer);const l=buffer.getChannelData(0),r=buffer.getChannelData(1)
 let peak=0,power=0,env=0
 for(let i=0;i<l.length;i++){
  env=Math.max(Math.abs(l[i]),Math.abs(r[i]),env*.99955)
  const g=Math.min(1,.83/(env+.0001))*Math.min(1,(l.length-i)/(.35*rate))
  l[i]*=g;r[i]*=g;peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));power+=l[i]**2+r[i]**2
 }
 if(!Number.isFinite(peak)||peak<.0001)throw Error('Invalid render')
 return {buffer,stats:{timing:s.timing,peak,rms:Math.sqrt(power/(2*l.length)),rate,frames:s.frames.length,title:s.title,lines:Object.keys(s.clips||{}).length,seconds:buffer.duration}}
}
export function wav(buffer){
 const n=buffer.length,rate=buffer.sampleRate,out=new ArrayBuffer(44+n*4),view=new DataView(out)
 function str(i,x){for(const ch of x)view.setUint8(i++,ch.charCodeAt(0))}
 str(0,'RIFF');str(8,'WAVEfmt ');str(36,'data')
 for(const [i,x] of [[4,n*4+36],[16,16],[24,rate],[28,rate*4],[40,n*4]])view.setUint32(i,x,true)
 for(const [i,x] of [[20,1],[22,2],[32,4],[34,16]])view.setUint16(i,x,true)
 for(let j=0;j<2;j++){
  const data=buffer.getChannelData(j)
  for(let i=0;i<n;i++)view.setInt16(44+4*i+j*2,Math.round(data[i]*32767),true)
 }
 return new Blob([out],{type:'audio/wav'})
}
