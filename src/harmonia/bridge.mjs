// SPDX-License-Identifier: AGPL-3.0-only
// Only this dispatch shim is loaded before opt-in. The legacy classes are unchanged.
import {overlay} from '../genesis/overlay.mjs'
import {sing} from '../gaia/director.mjs'
import {EarthAudio as Base} from '../gaia/player.mjs'
export class EarthAudio extends Base{
 primeOverlay(){
  if(!this.playing||!this.layer||this.hRun||!this.aiEnabled)return
  this.fill()
  overlay(this).catch(e=>console.warn(e))
 }
 optionalFrame(f){
  if(!this.aiEnabled||!this.layer)return
  if(f.aiClip&&!f.aiJob.signal.aborted){
   f.phrase={...f.phrase,lyric:f.aiLine}
   sing(this,{...f,clips:f.aiClip},{bus:()=>this.layer.dry})
  }
  if(!this.queue.some(x=>x.aiClip))overlay(this).catch(e=>console.warn(e))
 }
 async start(channel=this.channel,align=false){
  this.cancelPreview?.()
  if(this.engine!=='harmonia'){
   if(this.hRun)this.pause(.18)
   return super.start(channel,align)
  }
  if(this.playing||this.layer)this.pause(.16)
  this.activeEngine='harmonia';this.playing=true;this.channel=channel;this.onChange('loadingAudio')
  const ticket=++this.token
  this.controller=new AbortController()
  this.preparing??=this.prepare().catch(e=>{this.preparing=null;throw e})
  const [mod]=await Promise.all([import('./live.mjs'),this.preparing])
  if(ticket!==this.token)return
  await this.context.resume()
  if(ticket!==this.token)return
  this.hRun=mod.session(this,this.controller.signal)
  this.tick()
 }
 setRows(rows){
  if(this.engine!=='harmonia')return super.setRows(rows)
  this.rows=rows;this.signature=null;this.tick()
 }
 fill(){if(!this.hRun&&this.engine!=='harmonia')super.fill()}
 tick(){if(this.hRun)this.hRun.tick();else if(this.engine!=='harmonia')super.tick()}
 proof(){return this.activeEngine==='harmonia'?{frames:[]}:super.proof()}
 pause(fade){
  if(this.hRun){
   this.hResume=this.hRun.position()
   if(this.hScore)delete this.hScore.clips
   this.hRun=null;this.loadedChannel=null;this.bank=new Map()
  }
  super.pause(fade)
 }
}
