// SPDX-License-Identifier: AGPL-3.0-only
import {arrange} from '../genesis/overlay.mjs'
import {silence} from '../genesis/optional.mjs'
import {arrangeProgram} from '../genesis/performance.mjs'
import {retime} from '../genesis/time.mjs'
import {trim} from '../genesis/gain.mjs'
import {get,speed} from '../genesis/select.mjs'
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
 const c=a.context,heavy=get('singer')==='chiaki',id=a.hId?.()||a.channel,o=a.hOptions||{},resume=a.hResume
 let pendingScore,active,upcoming,begin,index=0,busy=false,mix,layer,serial=0
 function changeProgram(){
  if(!active)return
  for(const s of [active,upcoming]){
   if(!s||s.meta.program===a.program)continue

   for(let i=s===active?index:0;i<s.frames.length;i++){
    const f=s.frames[i]

    if(!f.raw)Object.defineProperty(f,'raw',{value:f.notes.filter(n=>!['environment','reflection'].includes(n.role)).map(n=>({...n,velocity:Math.round(n.velocity/(f.program==='original'?1:.55+.45*({wind:.88,sleep:.64,focus:.78,meditation:.76}[f.program]||1)))}))})
    f.notes=arrangeProgram({...f,notes:f.raw},a.program).notes
    f.program=a.program
   }
   s.meta.program=a.program
  }
 }
 const valid=()=>!signal.aborted&&a.playing
 const fail=e=>{if(valid()){a.pause();a.onChange('audioError');a.hError=String(e)}}
 a.hError='';a.gaiaProgress=null;a.hResume=null
 function create(){
  const q=o.q>=0?o.q:Math.min(autoQuality(),a.hBudget??3)
  const seconds=o.seconds||300,language=catalog[id]?.festive?catalog[id].language:a.enableAI?a.nativeSolo?'el':'en':''
  const meta={speed:speed(),id,rows:a.rows.map(source),seed:(a.initialSeed+Math.imul(a.hSerial=(a.hSerial||0)+1,2654435761))>>>0,seconds,q,language,program:a.program}
  const use=!serial++&&resume?.meta.id===id&&resume.meta.seconds===seconds&&resume.meta.q===q&&resume.meta.language===language&&resume.meta.program===a.program
  const sung=catalog[id]?.language||(id==='gaia-grand'?language:'')
  const score=use?plan({...resume.meta,speed:speed()}):fresh({...meta,edition:4,theme:o.theme??-1,custom:sung&&o.personal?.lang===sung?o.personal:undefined})
  score.newSong=!use
  score.seek=use?resume.index:0
  score.complete=true
  score.meta.aiEnabled=!!a.aiEnabled
  return score
 }
 let vocalJob
 function refreshVoice(){
  vocalJob?.abort();silence(a)
  if(!active)return
  const s=active
  s.meta.aiEnabled=!!a.aiEnabled;s.meta.singer=get('singer')
  s.meta.overlayLang=document.documentElement.lang
  s.clips={};s.timing=[];s.voiceAt=index
  if(!a.aiEnabled||!valid())return
  if(!s.vocal)arrange(s,s.meta.overlayLang)
  if(!s.vocal||!s.frames.slice(index).some(f=>f.line>=0))return
  const job=vocalJob=new AbortController()
  const cancel=()=>job.abort()
  signal.addEventListener('abort',cancel,{once:true})
  a.gaiaProgress={done:0,n:s.vocal.lines.length}
  voices(c,s,job.signal,p=>{if(!job.signal.aborted)a.gaiaProgress=p}).catch(e=>{
   if(!job.signal.aborted)a.gaiaProgress={error:String(e)}
  }).finally(()=>signal.removeEventListener('abort',cancel))
 }
 function activate(s,time){
  if(s.newSong&&remember(s)===false)a.hHistoryError=true
  active=s;a.hScore=s;index=s.seek;begin=time-s.frames[index].offset
  a.hBegin=begin;a.generation++;a.activeEngine='harmonia';a.activeChannel=a.channel
  a.quality='samples';a.loadedChannel=null
  a.gaiaProgress=s.error?{error:s.error}:s.progress||null
  a.onChange('playing');refreshVoice()
 }
 async function start(){
  busy=true
  const started=performance.now(),s=pendingScore=create()
  const bank=s.seek>=0&&!s.newSong&&resume.bank?.size?resume.bank:await samples(c,s,signal)
  if(!valid())return
  if(o.q<0&&performance.now()-started>4500)a.hBudget=Math.max(0,s.meta.q-1)
  if(!valid())return
  a.bank=bank
  a.hStartMs=performance.now()-started
  layer=a.layer={dry:c.createGain(),wet:c.createGain(),nodes:new Set()}
  a.layers.add(layer);layer.dry.connect(a.input);layer.wet.connect(a.room)
  layer.dry.gain.value=layer.wet.gain.value=trim('harmonia',id)*(s.vocal?1:s.calm?3:1.75)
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
  changeProgram()
  const rate=speed()
  // The second bar may still be entirely uncommitted. Do not cut a sung line.
  if(rate!==active.meta.speed&&index&&!active.vocal&&!document.hidden){
   const f=active.frames[index-1],row=a.produced.at(-1),at=f.plan[0].duration
   if(row?.phrase===f&&row.start+at>c.currentTime+1.16&&index<active.frames.length){
    const k=active.meta.speed/rate,delta=(f.duration-at)*(k-1)
    for(const n of new Set([...f.notes,...(f.raw||[])]))if(n.time>=at){n.time=at+(n.time-at)*k;n.duration*=k}
    for(const item of a.pending)if(item.time>=row.start+at)item.time=row.start+at+(item.time-row.start-at)*k
    f.plan[1].duration*=k;f.plan[1].bpm/=k
    row.end+=delta;f.duration+=delta;active.frames[index].offset+=delta
    row.revision=(row.revision||0)+1
   }
  }
  retime(active,rate,index);if(upcoming)retime(upcoming,rate,0)
  const now=c.currentTime,end=begin+active.length
  if(active.error){fail(active.error);return}
  if(o.continuous&&!upcoming&&active.complete&&end-now<(35)&&a.rows.length){
   const next=upcoming=create()
   if(next.parts.join()===active.parts.join()&&next.meta.q===active.meta.q)next.bank=a.bank
   else samples(c,next,signal).then(bank=>{next.bank=bank}).catch(fail)
  }
  if(now>=end-.035){
   if(!upcoming){a.hEnded=true;a.pause(.32);a.hResume=null;return}
   if(upcoming.error){fail(upcoming.error);return}
   if(!upcoming.bank||upcoming.vocal&&!upcoming.complete){a.onChange('loadingAudio');return}
   a.bank=upcoming.bank;delete upcoming.bank
   activate(upcoming,Math.max(end,now+.025));upcoming=null
  }
  const horizon=document.hidden?12:1.15
  while(index<active.frames.length&&begin+active.frames[index].offset<now+horizon){
   const f=active.frames[index++],row=frame(active,f,begin+f.offset)
   if(row.end<now){a.lateTicks=(a.lateTicks||0)+1;continue}
   row.generation=a.generation;row.before.gaia=active.p?.id;row.before.resume={meta:active.meta,index:f.index}
   a.produced.push(row);if(a.produced.length>a.savedWindow)a.produced.shift()
   if(f.line>=0&&!active.clips?.[f.line]){if(a.aiEnabled)a.missingClips=(a.missingClips||0)+1;row.phrase={...f,lyric:'',pendingVoice:true}}
   extra(a,o.waitVoice&&!a.gaiaProgress?.ready?{...active,clips:{}}:active,row,mix,valid).catch(fail)
   for(const n of f.notes)if(!n.cue)a.pending.push({note:n,time:row.start+n.time})
  }
  a.pending.sort((x,y)=>x.time-y.time)
  while(a.pending.length&&a.pending[0].time<now+horizon){
   const {note,time}=a.pending.shift(),start=Math.max(time,now+.008),duration=note.duration-(start-time)
   if(duration>.04)playNote(a,{...note,duration},start,mix)
  }
  a.activity=a.activity.filter(x=>x.t>now-1.6)
  a.queue=[{end:begin+active.length}]
 }
 function position(){
  if(!active)return pendingScore?{meta:pendingScore.meta,index:pendingScore.seek}:resume
  return {meta:active.meta,index:Math.max(0,active.frames.findLastIndex(f=>f.offset<=c.currentTime-begin))}
 }
 function adjust(){if(mix)for(const k of Object.keys(mix.buses))mix.bus(k)}
 return {tick,position,adjust,refreshVoice}
}
