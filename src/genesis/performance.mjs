// SPDX-License-Identifier: AGPL-3.0-only
import {programs} from '../orchestra/orchestra-catalog.mjs'
// Use the original orchestral scene and resonator renderer on non-Atlas scores.
export function arrangeProgram(p,id){
 const spec=programs[id]
 if(!spec?.scenes)return p
 const notes=p.notes.map(n=>n.cue?n:{...n,velocity:Math.max(1,Math.round(n.velocity*(.55+.45*spec.dynamics)))})
 const seed=parseInt(notes.find(n=>n.source)?.source?.slice(0,8)||'13',16)>>>0
 const base={seed,pan:.08,cents:0,station:p.sources?.[0],source:notes[0]?.source,variant:0,slide:0,vibrato:0}
 const scene=spec.scenes[(seed+p.index)%spec.scenes.length]
 notes.push({...base,role:'environment',instrument:'soundscape',scene,grain:.25,pitch:48,time:0,duration:p.duration,velocity:id==='focus'?32:43})
 const cues=p.notes.filter(n=>Number.isFinite(n.pitch)&&!n.cue&&n.instrument!=='drums')
 let t=-2,i=0
 for(const n of cues){
  if(n.time<t||i>=9)continue
  t=n.time+spec.spacing*.48
  notes.push({...base,role:'reflection',instrument:'resonator',material:spec.materials[(seed+i)%spec.materials.length],time:n.time,pitch:69+(n.pitch+3)%12,duration:Math.min(p.duration-n.time,1.32*spec.duration),velocity:id==='wind'?58:36,pan:.54*Math.sin(i++*2.35)})
 }
 return {...p,program:id,notes:notes.sort((a,b)=>a.time-b.time)}
}
import {adjust,ratio} from './select.mjs'
const speeds=new Set(Array.from({length:25},(_,i)=>ratio(i/2-4)))
export function replayTempo(score,{rate,program,bars},classic){
 if(!Object.hasOwn(programs,program)||!speeds.has(rate)||!Array.isArray(bars)||bars.length>256)throw Error('performance')
 const f=adjust(classic?arrangeProgram(score,program):score,rate)
 for(const [j,next] of bars){
  if(!speeds.has(next)||!Number.isInteger(j)||j<0||j>=f.plan.length)throw Error('bar')
  const at=f.plan.slice(0,j).reduce((s,b)=>s+b.duration,0),k=rate/next
  for(const n of f.notes)if(n.time>=at){n.time=at+(n.time-at)*k;n.duration*=k}
  for(const b of f.plan.slice(j)){b.duration*=k;b.bpm/=k}
  f.duration=at+(f.duration-at)*k;rate=next
 }
 return f
}
