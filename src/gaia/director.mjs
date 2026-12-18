// SPDX-License-Identifier: AGPL-3.0-only
import {gate} from '../genesis/optional.mjs'
import {lease} from '../genesis/pool.mjs'
import {phraseVoice} from '../genesis/articulation.mjs'
// One worker per active player, with a single outstanding inference and two bounded song buffers.
import {isIris,get,cast,speed} from '../genesis/select.mjs'
import {song,lineParts,layout} from './lyrics.mjs'
export function prepareCycle(audio,lang,seed,report,design=null){
 const singer=get('singer')
 const worker=lease(new URL(singer==='chiaki'?'../genesis/chiaki.mjs':isIris(singer)?'../genesis/worker.mjs':design?.festive||/^h[fm]/.test(singer)?'../harmonia/phoni.mjs':'./neural/singer.mjs',import.meta.url))
 let job=0,stopped=false,pending,ready=null,current=null,started=-1,rendering=false
 const stop=()=>{stopped=true;if(!audio.aiEnabled)worker.terminate();else worker.park();pending?.reject(Error('Cancelled'));pending=null;ready=current=null}
 worker.onerror=e=>pending?.reject(Error(e.message))
 worker.onmessage=({data})=>{
  if(data.id!==pending?.id)return
  if(data.error)pending.reject(Error(data.error))
  else pending.resolve(data)
  pending=null
 }
 const next=async()=>{
  if(rendering||ready||stopped)return
  rendering=true
  try{
   const score=song(seed,lang,lang==='el',design),clips=[],n=score.lines.flatMap(x=>cast(lineParts(x),1,singer)).length
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   let done=0
   report({done,n,next:!!current})
   for(const line of score.lines){
    const stack=[]
    for(const part of cast(lineParts(line),1,singer)){
     const rateAt=speed();part.syllables=part.syllables.map(s=>({...s,beats:s.beats/speed()}))
     const {pcm,ms,rate,contour}=await new Promise((resolve,reject)=>{
      pending={id:++job,resolve,reject}
      worker.postMessage({...part,id:job})
     })
     if(stopped)return
     if(!pcm.length||pcm.some(x=>!Number.isFinite(x))||!pcm.some(x=>Math.abs(x)>.002))throw Error('Silent output')
     const buffer=audio.context.createBuffer(1,pcm.length,rate)
     buffer.copyToChannel(pcm,0)
     if(contour)line.contour=contour.map(c=>c.sample/rate)
     buffer.beats=part.syllables.map(x=>x.beats);buffer.scoredAt=rateAt;stack.push(buffer);report({done:++done,n,ms,next:!!current})
    }
    clips.push(stack)
    if(clips.length===1&&!current){ready={score,clips};audio.queue=[]}
   }
   if(current?.score!==score)ready={score,clips};report({done:n,n,ready:true,next:!!current})
   audio.queue=[]
  }catch(e){if(!stopped){report({error:String(e)});stop()}}
  finally{rendering=false;if(current&&!ready&&!stopped&&current.score.lines.length===current.clips.length)queueMicrotask(next)}
 }
 next()
 return {stop,take(index,commit){
  if(current&&index-started>=layout.length){
   // Never fill the following song with provisional notes before the boundary.
   if(!commit)return false
   current=null
  }
  if(!current&&ready&&commit){current=ready;ready=null;started=index;next()}
  if(!current||index-started>=layout.length)return null
  return {...current,at:index-started}
 }}
}
export function sing(audio,frame,mix){
 const clips=frame.clips
 if(!audio.aiEnabled||!clips)return
 const c=audio.context,layer=audio.layer
 clips.forEach((buffer,i)=>{
  const src=c.createBufferSource(),gain=c.createGain(),pan=c.createStereoPanner()
  const at=Math.max(frame.start,c.currentTime)
  gain.gain.setValueAtTime(0,at)
  gain.gain.linearRampToValueAtTime(.93/Math.sqrt(clips.length),at+.008)
  pan.pan.value=clips.length===1?0:(i/(clips.length-1)-.5)*.84
  src.buffer=phraseVoice(c,buffer,speed(),frame.phrase.duration-.06);src.connect(gain).connect(pan).connect(gate(audio,mix.bus('songs')))
  layer.nodes.add(src);src.onended=()=>{layer.nodes.delete(src);pan.disconnect()}
  const len=Math.min(src.buffer.duration,frame.phrase.duration-.025)
  gain.gain.setTargetAtTime(0,at+Math.max(.012,len-.05),.012)
  src.start(at);src.stop(at+len)
 })
}
