// SPDX-License-Identifier: AGPL-3.0-only
import {EarthAudio as Original} from '../audio.js?v=2.0.2'
// Engine selection and playback stay in the shared player. A private score queue is used only in GAIA.
import {silence} from '../genesis/optional.mjs'
import {adjust,speed} from '../genesis/select.mjs'
export class EarthAudio extends Original{
 async loadBank(channel,signal){
  const profile=this.gaiaChoice?.()
  if(profile){
   const [score,ensemble]=await Promise.all([import('./score.mjs'),import('./ensemble.mjs')])
   this.gaiaScore=score;this.gaiaEnsemble=ensemble
   const {bank}=await import('./bank.mjs')
   if(signal.aborted)return new Map()
   const [samples]=await Promise.all([bank(this.context,profile,signal),ensemble.prepare(this.context,profile,score.field[profile.id]).catch(e=>{if(!signal.aborted)this.gaiaUnavailable?.(profile,e)})])
   return samples
  }
  return super.loadBank(channel,signal)
 }
 transition(fade){
  const profile=this.gaiaChoice?.()
  if(this.stateKey?.startsWith('gaia:')){
   this.gaiaPositions??=new Map()
   this.gaiaPositions.set(this.stateKey,this.state)
   this.state=this.previousState;this.stateKey=this.previousKey
  }
  super.transition(fade)
  if(!profile||profile.base!==this.channel||!this.gaiaScore)return
  this.previousState=this.state;this.previousKey=this.stateKey
  this.stateKey='gaia:'+profile.id
  this.state=this.gaiaPositions?.get(this.stateKey)??{channel:profile.base,gaia:profile.id,phrase:0}
  this.loadedChannel=null
  this.layer.gaia=profile
 }
 fill(){
  const profile=this.layer?.gaia
  if(!profile)return super.fill()
  if(!this.rows.length||!this.state)return
  let before=this.queue.at(-1)?.after??this.state,start=this.queue.at(-1)?.end??this.next
  while(start-this.next<Math.min(this.bufferSeconds,42)&&this.queue.length<20){
   const inputs=this.rows.map(({id,normal,sha256,windowStart})=>({id,normal,sha256,windowStart}))
   const cycle=this.director?.take(before.phrase,this.queue.length===0)
   if(cycle===false)break
   const phrase=adjust(this.gaiaScore.compose(profile,inputs,before.phrase,this.initialSeed,this.program,cycle),speed())
   const end=start+phrase.duration,after={...before,phrase:before.phrase+1}
   this.queue.push({before,after,start,end,phrase,inputs,records:this.rows,algorithm:'gaia-3',clips:cycle?.clips[phrase.line],cycleClips:cycle?.clips})
   before=after;start=end
  }
 }
 note(n,t,layer){
  if(layer.gaia?.group==='songs'&&n.instrument==='guitar'&&this.gaiaScore.design(layer.gaia).drive){
   if(!layer.drive){
    const shaper=this.context.createWaveShaper()
    const strength=layer.gaia.i===12?3:9
    shaper.curve=Float32Array.from({length:1025},(_,i)=>.33*Math.tanh((i/512-1)*strength))
    shaper.connect(layer.dry);layer.drive={dry:shaper,wet:layer.wet,nodes:layer.nodes}
   }
   return super.note(n,t,layer.drive)
  }
  if(!layer.gaia||!n.cue)return super.note(n,t,layer)
  this.activity.push({id:n.station,instrument:n.instrument,t,velocity:n.velocity})
 }
 resetOdyssey(seed,state,history){
  this.gaiaPositions=new Map()
  if(state?.gaia)this.gaiaPositions.set('gaia:'+state.gaia,state)
  super.resetOdyssey(seed,state?.gaia?null:state,history)
 }
 pause(fade){silence(this);this.stopSinging();super.pause(fade)}
 stopSinging(){
  this.gaiaProgress=null
  if(!this.director)return
  this.director.stop();this.director=null;this.singingId=null
  this.produced.forEach(f=>{if(f.clips)delete f.clips})
 }
 async start(channel=this.channel,align=false){
  const profile=this.gaiaChoice?.()
  silence(this);this.stopSinging()
  await super.start(channel,align)
  await this.startSinging(profile)
 }
 setRows(rows){
  super.setRows(rows)
  if(rows.length&&this.playing&&this.layer?.gaia&&!this.director)this.startSinging(this.layer.gaia)
 }
 async startSinging(profile){
  if(!this.aiEnabled||!this.rows.length||this.layer?.gaia!==profile||!profile||!this.playing||this.director)return
  if(profile.group==='songs'||(profile.group==='grand'&&this.enableAI)){
   const layer=this.layer
   try{
   const mod=await import('./director.mjs')
   if(!this.aiEnabled||this.layer!==layer||!this.playing||this.director||this.gaiaChoice?.()!==profile)return
   this.singingId=profile.id;this.sing=mod.sing
   const seed=(this.initialSeed^parseInt(this.rows[0]?.sha256?.slice(0,8)||'0',16))>>>0
   const language=profile.language||(this.nativeSolo?'el':'en')
   this.director=mod.prepareCycle(this,language,seed^(profile.i*731),info=>{
    this.gaiaProgress=info;this.reportAI?.(info)
   },this.gaiaScore.songDesign(profile))
   }catch(e){this.gaiaProgress={error:String(e)};this.reportAI?.(this.gaiaProgress)}
  }
 }
}
