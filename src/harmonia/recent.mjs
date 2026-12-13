// SPDX-License-Identifier: AGPL-3.0-only
import {hash} from './poesis.mjs'
import {plan} from './score.mjs'
const key='poesis.4:'+new URL('../../',import.meta.url).pathname
let cache=[]
export function history(){
 try{const data=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(data)?data.filter(Array.isArray).slice(-1000):cache}catch{return cache}
}
export function clearHistory(){cache=[];localStorage.removeItem(key)}
const signature=s=>hash(s).toString(36)+'.'+hash('*'+s).toString(36)
export function fingerprint(s){
 const v=s.vocal
 return [v.theme,signature(s.title),signature(v.lines.map(x=>x.text).join('|')),signature(v.lines.filter(x=>x.role==='refrain').map(x=>x.text).join('|')),signature(s.frames.slice(0,8).flatMap(f=>f.notes.map(x=>x.pitch)).join(',')),...v.lines.map(x=>hash(x.text).toString(36))]
}
export function remember(s){
 if(!s.vocal?.streams)return
 const x=fingerprint(s),past=history()
 if(past.at(-1)?.[2]===x[2])return
 cache=past.concat([x]).slice(-1000)
 try{localStorage.setItem(key,JSON.stringify(cache));return true}catch{return false}
}
export function fresh(meta){
 const past=history()
 let best,penalty=Infinity
 for(let attempt=0;attempt<8;attempt++){
  const s=plan({...meta,attempt})
  if(!s.vocal||!past.length)return s
  const x=fingerprint(s)
  let cost=0
  for(const [i,y] of past.entries()){
   if(y[2]===x[2])cost+=500
   if(y[4]===x[4])cost+=30
   if(!meta.custom&&y[3]===x[3])cost+=100
   if(!meta.custom&&y[1]===x[1])cost+=15
   if(meta.theme===-1&&i>=past.length-12&&y[0]===x[0])cost+=10
   if(i>=past.length-2)cost+=x.slice(5).filter(z=>y.includes(z)).length
  }
  if(cost<penalty){best=s;penalty=cost}
  if(!cost)break
 }
 return best
}
