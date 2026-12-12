import {catalog} from './dev/src/gaia/catalog.mjs'
import {compose,design,field} from './dev/src/gaia/score.mjs'
import {song,layout,lineParts} from './dev/src/gaia/lyrics.mjs'
import {extract,structure,makePuzzle,grade} from './dev/src/voyage/model.mjs'
import {interactive,geometryAnswer,geometryGrade,routePuzzle,routeGrade,solveRoute} from './dev/src/voyage/challenges.mjs'
import {snapshots} from './dev/future/agent/archive.mjs'
import {createHash} from 'node:crypto'
import {strict as assert} from 'node:assert'
import fs from 'node:fs'
const ids=JSON.parse(fs.readFileSync('dev/src/gaia/neural/tokens.json'))
const rows=(await snapshots()).priority
let counts={phrases:0,geometry:0,route:0,autopilot:0}
const fingerprints=new Set(),shapes=new Set()
for(const p of Object.values(catalog)){
 const notes=[],art=[]
 for(const prog of ['original','wind','sleep','focus','meditation']){
  for(let n=0;n<8;n++){
   const f=compose(p,rows,n,4021,prog),model=extract(f)
   assert(f.notes.every(x=>Number.isFinite(x.duration)&&x.duration>0&&x.time>=0&&x.time+x.duration<=f.duration+.001))
   counts.phrases++
   if(prog==='original'){
    notes.push(f.notes.filter(x=>!x.cue).map(x=>[x.pitch,x.time,x.duration,x.instrument]))
    art.push(structure(model,p.base,1729).sequence)
   }
   for(const kind of ['copy','complete','melody']){
    const c=interactive(model,{kind,channel:p.base,difficulty:'master',seed:123})
    assert(geometryGrade(c,geometryAnswer(c)));counts.geometry++
   }
   const z=routePuzzle(model,{level:'256',seed:143})
   assert(routeGrade(z,solveRoute(z)));counts.route++
   const q=makePuzzle(model,{mode:'infinity',seed:451,level:'2'})
   assert(q.answer.length);counts.autopilot++
   if(f.clip)assert(field[p.id].includes(f.clip))
   for(const c of f.notes.filter(x=>x.instrument==='call')){
    if(p.group!=='grand'&&p.id!=='gaia-tropical')assert(c.species===p.i&&c.bird===(p.group==='birds'))
   }
  }
 }
 const h=createHash('sha256').update(JSON.stringify(notes)).digest('hex')
 fingerprints.add(h);shapes.add(JSON.stringify(art))
 console.log(JSON.stringify({id:p.id,...design(p),music:h}))
}
for(const lang of ['en','el'])for(let i=0;i<100;i++){
 const c=song(i,lang)
 for(const line of c.lines)for(const part of lineParts(line))for(const syll of part.syllables){
 assert([...syll.ipa].every(ch=>ch in ids),syll.ipa);assert(/[aeiouɛɪæʌɑɔəɚɜʊAIWYQO]/.test(syll.ipa),syll.ipa)
 }
}
console.log(JSON.stringify({...counts,distinctMusic:fingerprints.size,distinctArt:shapes.size,songLength:layout.length*6}))
