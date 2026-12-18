// SPDX-License-Identifier: AGPL-3.0-only
import {song} from '../gaia/lyrics.mjs'
import {speed} from './select.mjs'
// A sparse optional vocal part following pitches of the unmodified instrumental phrases.
export function arrange(s,lang){
 if(s.vocal)return
 const v=song(s.meta.seed,lang,lang==='el'),lines=[]
 for(let i=s.liveQueue?0:1;i<s.frames.length&&lines.length<12;i+=2){
  const f=s.frames[i],pitched=f.notes.filter(n=>!n.cue&&n.instrument!=='drums'&&Number.isFinite(n.pitch))
  const lead=pitched.filter(n=>n.role==='lead'),pool=lead.length?lead:pitched
  if(!pool.length||f.duration<1.65)continue
  const line=v.lines[lines.length],seconds=Math.min(4,f.duration-.32)
  line.syllables.forEach((sy,j)=>{
   let pitch=Math.round(pool[Math.floor(j*pool.length/line.syllables.length)].pitch)
   sy.note=55+((pitch-55)%12+12)%12
   sy.beats=seconds/line.syllables.length
  })
  f.line=lines.length;f.lyric=line.text;lines.push(line)
 }
 if(lines.length)s.vocal={...v,lines}
}
export async function overlay(a){
 if(!a.aiEnabled||!a.playing||!a.layer||a.hRun||a.director||a.layer.gaia?.group==='songs'||a.layer.gaia?.group==='grand'&&a.enableAI)return
 const queue=a.queue
 if(!queue.length||a.overlayJob||queue[0].overlayPlanned)return
 const job=a.overlayJob=new AbortController(),layer=a.layer
 const s={liveQueue:true,meta:{edition:4,q:1,speed:speed(),seed:(a.initialSeed^parseInt(a.rows[0]?.sha256?.slice(0,8)||'0',16)^a.generation)>>>0},frames:queue.slice(0,6).map(x=>({...x.phrase,line:-1}))}
 arrange(s,document.documentElement.lang)
 const targets=queue.slice(0,s.frames.length);targets.forEach(f=>f.overlayPlanned=true)
 try{
  if(!s.vocal)return
  const {voices}=await import('../harmonia/sound.mjs')
  if(job.signal.aborted)return
  await voices(a.context,s,job.signal,p=>{
   if(job.signal.aborted||layer!==a.layer)return
   a.gaiaProgress=p
   for(const [i,f] of s.frames.entries())if(s.clips[f.line]&&targets[i].start>a.context.currentTime+.05){
    targets[i].aiClip=s.clips[f.line];targets[i].aiLine=f.lyric;targets[i].aiJob=job
   }
  })
 }catch(e){if(!job.signal.aborted)a.gaiaProgress={error:String(e)}}
 finally{if(a.overlayJob===job)a.overlayJob=null}
}
