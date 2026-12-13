// Run from the candidate directory with pristine v3 next to it in ../orig.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {plan} from '../src/harmonia/score.mjs'
import {midi,xml} from '../src/harmonia/files.mjs'
const rows=JSON.parse(fs.readFileSync('QA/harmonia/windows.json'))
async function load(path){
 const [atlas,classic,gaia,catalog,model]=await Promise.all(['orchestra/atlas.mjs','phrase-score.mjs','gaia/score.mjs','gaia/catalog.mjs','voyage/model.mjs'].map(x=>import(path+'src/'+x)))
 return {atlas,classic,gaia,catalog:catalog.catalog,model}
}
const old=await load('../../orig/'),now=await load('../')
function test(m,id,engine){
 let h=createHash('sha256')
 for(const program of engine==='classic'?['original']:['original','sleep','wind','focus','meditation']){
  const p=m.catalog[id]
  let state=p?null:m[engine].createState(1717,id,program)
  for(let i=0;i<8;i++){
   const r=p?{phrase:m.gaia.compose(p,rows,i,1717,program)}:m[engine].generatePhrase(state,rows)
   const model=m.model.extract(r.phrase)
   const games=m.model.modes.map(mode=>m.model.makePuzzle(model,{mode}))
   h.update(JSON.stringify([r,model,games]));state=r.state
  }
 }
 return h.digest('hex')
}
console.log('source,id,legacy_engine_score_geometry_games_SHA256,matched,v4_score,v4_audio_300s,voice')
for(const code of JSON.parse(fs.readFileSync('src/gaia/ids.json'))){
 const [engine,id]=code.split(':'),a=test(old,id,engine),b=test(now,id,engine)
 assert.equal(a,b)
 for(const seconds of [180,300,600,900]){
  const opts={id,seconds,seed:1717,rows,q:[180,300,600,900].indexOf(seconds)}
  const s=plan(opts)
  assert.equal(s.frames.at(-1).section,'finale')
  assert(Math.abs(s.frames.reduce((t,f)=>t+f.duration,0)-seconds)<.001)
  for(const f of s.frames){
   for(const n of f.notes)assert([n.pitch,n.duration,n.time,n.velocity,n.cents].every(Number.isFinite)&&n.time>=0&&n.duration>0&&n.time+n.duration<=f.duration+.00001)
   const model=now.model.extract(f)
   if(f.index===1)for(const mode of now.model.modes)now.model.makePuzzle(model,{mode})
  }
  if(seconds===300){
   assert.deepEqual(plan(opts),s)
   assert.notDeepEqual(plan({...opts,seed:1718}).frames,s.frames)
   assert(midi(s).length>100&&xml(s).includes('</score-partwise>'))
  }
 }
 console.log([engine,id,a,'yes','3/5/10/15',fs.existsSync('QA/harmonia/B-v4-'+id+'-300.json')?'rendered':'not tested',now.catalog[id]?.language||'-'].join(','))
}
