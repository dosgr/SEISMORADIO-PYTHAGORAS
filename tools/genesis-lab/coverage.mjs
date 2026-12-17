import {catalog} from '../app/src/gaia/catalog.mjs'
import {compose} from '../app/src/gaia/score.mjs'
import {plan,ids} from '../app/src/harmonia/score.mjs'
import * as C from '../app/src/phrase-score.mjs'
import * as A from '../app/src/orchestra/atlas.mjs'
import {ratio,adjust} from '../app/src/genesis/select.mjs'
import {arrangeProgram,replayTempo} from '../app/src/genesis/performance.mjs'
import {programs} from '../app/src/orchestra/orchestra-catalog.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const rows=JSON.parse(readFileSync('qa/rows.json')).priority
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
const table=[['engine','channel','programme','score_sha','tempos','minimum','maximum','phrases_differing','phrases_sampled']]
for(const eng of ['Classic','Atlas','Harmonia']){
 for(const id of eng==='Classic'?C.channels:ids){
  const marks=new Set()
  for(const program of Object.keys(programs)){
   const generate=(seed,speed=1)=>{
    if(eng==='Harmonia')return plan({rows,id,seed,speed,program,edition:4,q:1,seconds:180}).frames
    if(eng==='Atlas'&&catalog[id])return Array.from({length:8},(_,j)=>adjust(compose(catalog[id],rows,j,seed,program),speed))
    const e=eng==='Classic'?C:A
    let state=e.createState(seed,id,program)
    return Array.from({length:8},(_,j)=>{
     const {phrase,state:next}=e.generatePhrase(state,rows);state=next
     return adjust(eng==='Classic'?arrangeProgram(phrase,program):phrase,speed)
    })
   }
   const frames=generate(437),other=generate(911)
   const sig=f=>digest(f.notes.map(n=>[n.pitch,n.instrument,n.duration,n.time,n.velocity,n.material,n.scene]))
   const changed=frames.filter((f,j)=>other[j]&&sig(f)!==sig(other[j])).length
   const sha=digest(frames.map(sig));marks.add(sha)
   const times=[]
   for(let v=-4;v<=8;v+=.5){
    const s=ratio(v),all=generate(437,s)
    assert.equal(all.length,frames.length)
    for(const [i,p] of all.entries()){
     assert(Math.abs(p.duration*s-frames[i].duration)<1e-6&&p.notes.length&&p.notes.every(n=>Number.isFinite(n.time+n.duration)),eng+id)
     assert(p.notes.every((n,j)=>n.pitch===frames[i].notes[j].pitch&&Math.abs(n.time*s-frames[i].notes[j].time)<1e-5),id)
    }
    times.push(all[0].duration)
   }
   table.push([eng,id,program,sha,new Set(times).size,times[24],times[0],changed,frames.length])
  }
  if(marks.size<5)console.log('program collision',eng,id,marks.size)
  console.log(eng,id,marks.size)
 }
}
writeFileSync('qa/coverage.csv',table.map(x=>x.join(',')).join('\n'))
