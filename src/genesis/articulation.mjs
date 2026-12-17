// SPDX-License-Identifier: AGPL-3.0-only
import {get} from './select.mjs'
import {fitVoice} from './time.mjs'
export function voiceTempo(){
 const n=Number(get('voiceTempo','0'))
 return Number.isFinite(n)?Math.min(4,Math.max(-4,Math.round(n*2)/2)):0
}
// Warp the start of each syllable and compensate in the held vowel.
// Keep the line entry fixed. Consume only available rest before the next line.
export function phraseVoice(c,b,speed,limit=Infinity,v=voiceTempo()){
 if(!v)return fitVoice(c,b,speed)
 const original=b.duration*(b.scoredAt||1)/speed
 const stretch=2**(-v/16)-1,beats=b.beats?.length?b.beats:[1]
 const sum=beats.reduce((a,x)=>a+x,0)
 const end=Math.min(original*(1+stretch*.65),original+ .24,limit)
 const points=[[0,0]]
 let pos=0,prev=0
 for(let j=0;j<beats.length;j++){
  const next=pos+original*beats[j]/sum
  const last=j===beats.length-1
  // Restrict displacement of internal note boundaries to 72 ms.
  const shift=Math.sign(stretch)*Math.min(.072,Math.abs(stretch)*next*.56)
  const dest=last?end:Math.min(next+shift,end-(original-next)*.76)
  const span=dest-prev
  const k=Math.min(.48,.12/(next-pos))
  points.push([prev+span*k*(1+stretch*.84),pos+(next-pos)*k],[dest,next])
  pos=next;prev=dest
 }
 let j=1
 const map=t=>{
  while(j+1<points.length&&points[j][0]<t)j++
  const [a,x]=points[j-1],[d,y]=points[j]
  return (x+(t-a)*(y-x)/(d-a)) * b.duration / original
 }
 return fitVoice(c,b,speed,{v,end,map})
}
