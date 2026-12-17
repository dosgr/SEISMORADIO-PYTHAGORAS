import * as C from '../app/src/phrase-score.mjs'
import * as A from '../app/src/orchestra/atlas.mjs'
import {adjust} from '../app/src/genesis/select.mjs'
import {catalog} from '../app/src/gaia/catalog.mjs'
import {compose} from '../app/src/gaia/score.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const rows=JSON.parse(readFileSync('qa/rows.json'))
let data=[]
for(const [name,engine,ids] of [['classic',C,C.channels],['atlas',A,A.channels],['profiles',null,Object.keys(catalog)]]){
 for(const id of ids){
 const durations=new Set();let changes=0
 for(let n=-8;n<=16;n++){
 const a=[rows.priority,rows.global].map(r=>adjust(engine?engine.generatePhrase(engine.createState(437,id,'original'),r).phrase:compose(catalog[id],r,3,437,'original'),2**(n/(n>0?16:32))))
 if(!a.every(p=>Number.isFinite(p.duration)&&p.notes.length&&p.notes.every(y=>Number.isFinite(y.time+y.duration+((y.procedural||y.cue)?0:y.pitch)))))throw Error(id)
 durations.add(a[0].duration)
 const notes=p=>JSON.stringify(p.notes.map(x=>[x.pitch,x.duration,x.time,x.velocity]))
 changes+=+(notes(a[0])!==notes(a[1]))
 }
 data.push([name,id,durations.size,changes])
 }}
writeFileSync('qa/matrix.json',JSON.stringify(data))
console.log(data.length,data.filter(y=>y[2]!==25||y[3]!==25))
