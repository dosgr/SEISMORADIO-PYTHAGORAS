import {catalog} from './baseline/src/gaia/catalog.mjs'
import {compose} from './baseline/src/gaia/score.mjs'
import {plan,ids} from './baseline/src/harmonia/score.mjs'
import * as C from './baseline/src/phrase-score.mjs'
import * as A from './baseline/src/orchestra/atlas.mjs'
import {ratio,adjust} from './baseline/src/genesis/select.mjs'
import {arrangeProgram,replayTempo} from './baseline/src/genesis/performance.mjs'
import {programs} from './baseline/src/orchestra/orchestra-catalog.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const rows=JSON.parse(readFileSync('Source/qa/rows.json')).priority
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
   for(const seed of [437,911])console.log(eng,id,program,seed,digest(generate(seed,ratio(4))))
  }
 }
}
