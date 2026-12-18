// SPDX-License-Identifier: AGPL-3.0-only
import {trim} from '../genesis/gain.mjs'
import {playbackGain} from '../orchestra/playback-mix.mjs'
export function attach(audio,entry,fail){
 const levels={songs:.94,voices:.86,birds:.64,animals:.76,nature:.85,music:.78}
 let buses={},module,activeLayer
 audio.gaiaChoice=entry
 audio.gaiaUnavailable=profile=>{if(profile===entry())fail()}
 const mix={
  bus(kind){
   if(!buses[kind]){
    const gain=audio.context.createGain();gain.gain.value=levels[kind];gain.connect(audio.input);buses[kind]=gain
   }
   return buses[kind]
  }
 }
 function music(){
  if(!entry()||!audio.layer||audio.layer!==activeLayer)return
  for(const node of [audio.layer.dry,audio.layer.wet])node.gain.setTargetAtTime(levels.music*trim('atlas',entry().id)*playbackGain(audio.activeChannel,audio.program),audio.context.currentTime,.08)
 }
 audio.onFrame=frame=>{
  const profile=entry()
  if(!profile||frame.before.channel!==profile.base||audio.activeEngine!=='atlas')return
  if(frame.phrase.gaia!==profile.id)return
  if(audio.aiEnabled){
   frame.clips??=frame.cycleClips?.[frame.phrase.line]
   if(frame.clips)audio.sing(audio,frame,mix)
  }
  activeLayer=audio.layer;music()
  const valid=()=>entry()===profile&&audio.playing&&frame.generation===audio.generation&&audio.layer===activeLayer
  if(profile.group==='songs')return
  ;(module??=import('./ensemble.mjs')).then(m=>valid()&&m.play(audio,frame,profile,mix,valid)).catch(err=>{
   console.warn('GAIA',err);fail()
  })
 }
 return {levels,buses,music,preload:()=>{module??=import('./ensemble.mjs');module.catch(fail)}}
}
