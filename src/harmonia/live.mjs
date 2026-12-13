// SPDX-License-Identifier: AGPL-3.0-only
import {fresh,remember} from './recent.mjs'
import {catalog} from '../gaia/catalog.mjs'
import {plan} from './score.mjs'
import {samples,voices,mixer,playNote,extra,frame} from './sound.mjs'
import {status} from '../seismic.js'
export function autoQuality(){
 const n=navigator.hardwareConcurrency||4,m=navigator.deviceMemory||4
 return m<=2||n<=2?0:n>=12&&m>=8&&navigator.gpu?3:n>=6&&m>=4?2:1
}
const source=r=>({id:r.id,sha256:r.sha256,normal:r.normal,windowStart:r.windowStart,windowEnd:r.windowEnd,historic:r.historic,availability:r.availability||status(r),url:r.url,transport:r.transport})
export function session(a,signal){
 const c=a.context,id=a.hId?.()||a.channel,o=a.hOptions||{},resume=a.hResume
 let active,upcoming,begin,index=0,busy=false,mix,layer,serial=0
 const valid=()=>!signal.aborted&&a.playing
 const fail=e=>{if(valid()){a.pause();a.onChange('audioError');a.hError=String(e)}}
 a.hError='';a.gaiaProgress=null;a.hResume=null
 function create(){
  const q=o.q>=0?o.q:Math.min(autoQuality(),a.hBudget??3)
  const seconds=o.seconds||300,language=a.enableAI?a.nativeSolo?'el':'en':''
  const meta={id,rows:a.rows.map(source),seed:(a.initialSeed+Math.imul(a.hSerial=(a.hSerial||0)+1,2654435761))>>>0,seconds,q,language,program:a.program}
  const use=!serial++&&resume?.meta.id===id&&resume.meta.seconds===seconds&&resume.meta.q===q&&resume.meta.language===language&&resume.meta.program===a.program
  const sung=catalog[id]?.language||(id==='gaia-grand'?language:'')
  const score=use?plan(resume.meta):fresh({...meta,edition:4,theme:o.theme??-1,custom:sung&&o.personal?.lang===sung?o.personal:undefined})
  score.newSong=!use
  score.seek=use?resume.index:0
  score.loading=voices(c,score,signal,info=>{if(valid()&&(!active||active===score))a.gaiaProgress=info;score.progress=info}).catch(e=>{
   score.error=String(e);if(valid()&&(!active||active===score))a.gaiaProgress={error:score.error}
  })
  score.loading.then(()=>{score.complete=true})
  return score
 }
 function activate(s,time){
  if(s.newSong&&remember(s)===false)a.hHistoryError=true
  active=s;a.hScore=s;index=s.seek;begin=time-s.frames[index].offset
  a.hBegin=begin;a.generation++;a.activeEngine='harmonia';a.activeChannel=a.channel
  a.quality='samples';a.loadedChannel=null
  a.gaiaProgress=s.error?{error:s.error}:s.progress||null
  a.onChange('playing')
 }
 async function start(){
  busy=true
  const started=performance.now(),s=create(),bank=await samples(c,s,signal)
  if(o.q<0&&performance.now()-started>4500)a.hBudget=Math.max(0,s.meta.q-1)
  if(o.waitVoice&&s.vocal){
   a.hPreparing=s
   await s.loading
   if(a.hPreparing===s)a.hPreparing=null
  }
  if(!valid())return
  a.bank=bank
  a.hStartMs=performance.now()-started
  layer=a.layer={dry:c.createGain(),wet:c.createGain(),nodes:new Set()}
  a.layers.add(layer);layer.dry.connect(a.input);layer.wet.connect(a.room)
  layer.dry.gain.value=layer.wet.gain.value=s.vocal?1:s.calm?3:1.75
  mix=mixer(a,s,layer,a.hLevels)
  a.queue=[];a.pending=[];a.activity=[]
  activate(s,c.currentTime+.12);busy=false
  tick()
 }
 function tick(){
  if(!valid()||busy||c.state!=='running')return
  if(!active){
   if(!a.rows.length){a.onChange('waitingData');return}
   start().catch(fail);return
  }
  const now=c.currentTime,end=begin+active.meta.seconds
  if(o.continuous&&!upcoming&&end-now<(active.vocal?(o.waitVoice?285:145):35)&&a.rows.length){
   const next=upcoming=create()
   if(next.parts.join()===active.parts.join()&&next.meta.q===active.meta.q)next.bank=a.bank
   else samples(c,next,signal).then(bank=>{next.bank=bank}).catch(fail)
  }
  if(now>=end-.035){
   if(!upcoming){a.hEnded=true;a.pause(.32);a.hResume=null;return}
   if(!upcoming.bank||o.waitVoice&&upcoming.vocal&&!upcoming.complete){a.onChange('loadingAudio');return}
   a.bank=upcoming.bank;delete upcoming.bank
   activate(upcoming,Math.max(end,now+.025));upcoming=null
  }
  const horizon=document.hidden?12:Math.max(1.6,Math.min(4,1.8+active.meta.q*.6))
  while(index<active.frames.length&&begin+active.frames[index].offset<now+horizon){
   const f=active.frames[index++],row=frame(active,f,begin+f.offset)
   if(row.end<now)continue
   row.generation=a.generation;row.before.gaia=active.p?.id;row.before.resume={meta:active.meta,index:f.index}
   a.produced.push(row);if(a.produced.length>a.savedWindow)a.produced.shift()
   if(f.line>=0&&!active.clips?.[f.line])row.phrase={...f,lyric:'',pendingVoice:true}
   extra(a,active,row,mix,valid).catch(fail)
   for(const n of f.notes)if(!n.cue)a.pending.push({note:n,time:row.start+n.time})
  }
  while(a.pending.length&&a.pending[0].time<now+horizon){
   const {note,time}=a.pending.shift(),start=Math.max(time,now+.008),duration=note.duration-(start-time)
   if(duration>.04)playNote(a,{...note,duration},start,mix)
  }
  a.activity=a.activity.filter(x=>x.t>now-1.6)
  a.queue=[{end:begin+active.meta.seconds}]
 }
 function position(){
  if(!active)return
  return {meta:active.meta,index:Math.max(0,active.frames.findLastIndex(f=>f.offset<=c.currentTime-begin))}
 }
 function adjust(){if(mix)for(const k of Object.keys(mix.buses))mix.bus(k)}
 return {tick,position,adjust}
}
