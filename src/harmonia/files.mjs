// SPDX-License-Identifier: AGPL-3.0-only
import {extract} from '../voyage/model.mjs'
const credit='Generated with SEISMORADIO PYTHAGORAS ∞ — GAIA HARMONIA\nOriginal platform created by Lykourgos Kekempanos (Λυκ)\nhttps://pythagoras.dos.gr/'
export function packageScore(s){
 return JSON.stringify({format:'Harmonia/4',credit,title:s.title,meta:s.meta,lyrics:s.frames.filter(f=>f.lyric).map(f=>[f.offset,f.lyric]),geometry:s.frames.map(f=>extract(f).exact),frames:s.frames})
}
export function midi(s){
 // Real time, SMPTE 25 fps × 40 ticks per frame
 const bytes=t=>[...new TextEncoder().encode(t)]
 const vlq=n=>{const out=[n&127];while(n>>=7)out.unshift(128|(n&127));return out}
 const tag=bytes(credit),track=[0,255,1,...vlq(tag.length),...tag],events=[]
 const presets={piano:0,harp:46,violin:40,strings:48,bass:32,cello:42,clarinet:71,guitar:25,horn:60,flogera:73,bouzouki:105}
 const channels=new Map()
 for(const f of s.frames)for(const n of f.notes){
  if(n.cue)continue
  const k=n.material||n.instrument
  if(!channels.has(k)){
   const ch=k==='drums'?9:channels.size+(channels.size>=9?1:0)
   channels.set(k,ch);track.push(0,192+ch,presets[k]??10)
  }
  const ch=channels.get(k),t=Math.round(1000*(f.offset+n.time))
  events.push([t,144+ch,n.pitch,n.velocity],[t+Math.round(n.duration*1000),128+ch,n.pitch,0])
 }
 let last=0
 for(const [t,...ev] of events.sort((a,b)=>a[0]-b[0]||a[1]-b[1])){track.push(...vlq(t-last),...ev);last=t}
 track.push(...vlq(Math.max(0,Math.round(s.length*1000)-last)),255,47,0)
 const n=track.length
 return new Uint8Array([...bytes('MThd'),0,0,0,6,0,0,0,1,231,40,...bytes('MTrk'),n>>>24,n>>>16&255,n>>>8&255,n&255,...track])
}
export function xml(s){
 const notes=s.frames.map((f,i)=>{
  let cursor=0
  const rest=d=>d>0?'<note><rest/><duration>'+d+'</duration></note>':''
  let out='<measure number="'+(i+1)+'"><attributes><divisions>480</divisions><time><beats>'+f.plan[0].beatGroups.reduce((a,b)=>a+b,0)*2+'</beats><beat-type>4</beat-type></time></attributes><sound tempo="'+f.plan[0].bpm+'"/>'
  const ticks=960*f.plan[0].beatGroups.reduce((a,b)=>a+b,0),lead=f.notes.filter(n=>n.role==='lead')
  for(const [j,n] of lead.entries()){
   const start=Math.round(ticks*n.time/f.duration),stop=Math.round(ticks*Math.min(n.time+n.duration,lead[j+1]?.time??f.duration)/f.duration)
   const pc=n.pitch%12,step='CCDDEFFGGAAB'[pc]
   out+=rest(start-cursor)+'<note><pitch><step>'+step+'</step><alter>'+([1,3,6,8,10].includes(pc)?1:0)+'</alter><octave>'+(Math.floor(n.pitch/12)-1)+'</octave></pitch><duration>'+(stop-start)+'</duration></note>'
   cursor=stop
  }
  return out+rest(ticks-cursor)+'</measure>'
 }).join('')
 return '<?xml version="1.0" encoding="UTF-8"?><score-partwise version="4.0"><identification><rights>'+credit+'</rights></identification><part-list><score-part id="P1"><part-name>Harmonia</part-name></score-part></part-list><part id="P1">'+notes+'</part></score-partwise>'
}
