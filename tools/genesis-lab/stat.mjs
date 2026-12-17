import {plan} from '../app/src/harmonia/score.mjs'
import {scan} from '../app/src/harmonia/poesis.mjs'
import {spoken} from '../app/src/genesis/diction.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const rows=JSON.parse(readFileSync('qa/rows.json')).priority
let checks=0
for(const x of 'αβγδεζηθικλμνξοπρστυφχψωάέήίόύώϊϋΐΰ')for(const v of [x,x.toUpperCase()])for(const q of ['',',','!','·','…',';','.',':'])for(let i=0;i<3;i++){
 const a=['γη','φως'];a.splice(i,0,v+q)
 const s=scan(a.join(' '),'el')
 assert(s.length>=3,JSON.stringify(a));checks++
}
console.log('letters',checks,spoken('Το γράμμα Ο. Η γη ή ο ήλιος. Ο.Η.Ε.'))
for(const id of ['gaia-song-zeibekiko','gaia-song-rock']){
 const sets=Array.from({length:5},()=>new Set())
 let gaps=0
 for(let seed=1;seed<=150;seed++){
  const variants=[rows,rows.map(r=>({...r,windowStart:r.windowStart+60000})),rows.map(r=>({...r,normal:{...r.normal,energy:1-r.normal.energy}})),rows.map(r=>({...r,normal:{...r.normal,transients:1-r.normal.transients}})),rows.map(r=>({...r,normal:{...r.normal,pulse:1-r.normal.pulse}}))]
  const lyrics=variants.map((r,j)=>{
   const s=plan({id,seed,rows:r,edition:4,seconds:180})
   const lines=s.vocal.lines.map(l=>l.text);const text=lines.join(' / ')
   if(seed===1)console.log(id,j,text)
   gaps+=lines.filter((x,k)=>k&&lines[k-1]===x).length
   return text
  })
  sets[0].add(lyrics[0]);for(let k=1;k<5;k++)if(lyrics[k]!==lyrics[0])sets[k].add(seed)
 }
 console.log(id,sets.map(s=>s.size),gaps)
}
