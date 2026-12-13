import {plan} from '../src/harmonia/score.mjs'
import {plan as old} from '../../preview/src/harmonia/score.mjs'
import {midi,xml,packageScore} from '../src/harmonia/files.mjs'
import {extract,makePuzzle,modes} from '../src/voyage/model.mjs'
import {fresh,remember,history,clearHistory} from '../src/harmonia/recent.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const rows=JSON.parse(fs.readFileSync('QA/harmonia/windows.json'))
let n=0,vocal=0
for(const code of JSON.parse(fs.readFileSync('src/gaia/ids.json'))){
 const id=code.split(':')[1]
 for(const [q,seconds] of [180,300,600,900].entries()){
  const opts={id,rows,q,seconds,seed:1717,language:id==='gaia-grand'?'el':''}
  assert.deepEqual(plan(opts),old(opts))
  const s=plan({...opts,edition:4})
  assert.deepEqual(s,plan(s.meta))
  assert.equal(s.frames.at(-1).section,'finale')
  assert(Math.abs(s.frames.reduce((t,f)=>t+f.duration,0)-seconds)<.001)
  for(const f of s.frames){
   for(const a of f.notes)assert([a.duration,a.time,a.pitch,a.velocity].every(Number.isFinite)&&a.duration>0&&a.time>=0&&a.duration+a.time<=f.duration+.0001)
   const m=extract(f)
   if(f.index===1)for(const mode of modes)makePuzzle(m,{mode})
  }
  assert(midi(s).length>100&&xml(s).includes('</score-partwise>'))
  if(s.vocal){
   assert(s.vocal.lines.length>=(seconds===900?39:seconds===600?27:15))
   assert(s.vocal.lines.every((x,j)=>s.frames.some(f=>f.line===j)))
   vocal++
  }
  n++
 }
}
console.log({n,vocal})
const opts={id:'gaia-song-laiko',rows,seed:11,seconds:300,q:1,theme:-1,edition:4}
let txt=''
global.localStorage={getItem:()=>txt,setItem:(key,v)=>txt=v,removeItem:()=>txt=''}
const s=fresh(opts)
remember(s);assert.notEqual(s.title,fresh(opts).title)
const a=JSON.parse(packageScore(s));assert.equal(plan(a.meta).title,a.title)
const arr=Array.from({length:14},(_,seed)=>plan({...opts,seed}))
for(let i=0;i<1010;i++)remember(arr[i%arr.length])
assert.equal(history().length,1000);console.log('history chars',txt.length);clearHistory();assert.equal(history().length,0)
for(const lang of ['el','en'])for(let theme=0;theme<200;theme++){
 const v=plan({...opts,theme,id:lang==='el'?'gaia-song-laiko':'gaia-song-pop'}).vocal
 assert.equal(v.theme,theme)
}
console.log('400 theme selections OK')
