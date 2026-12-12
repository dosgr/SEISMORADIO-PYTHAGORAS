import {allChannels,baseIds} from './ref/src/orchestra/atlas-catalog.mjs'
import {createHash} from 'node:crypto'
import {strict as assert} from 'node:assert'
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
const rows=[{id:'controlled-test',windowStart:1234,sha256:'c'.repeat(64),normal:{energy:.35,brightness:.55,transients:.62,pulse:.25,direction:.54}}]
let n=0
for(const path of ['orchestra/atlas.mjs','phrase-score.mjs']){
 const classic=path==='phrase-score.mjs'
 const [ref,dev]=await Promise.all(['ref','dev'].map(d=>import('./'+d+'/src/'+path)))
 for(const id of classic?baseIds:allChannels)for(const program of classic?['original']:['original','wind','meditation','sleep','focus']){
  let a=ref.createState(4021,id,program),b=dev.createState(4021,id,program)
  for(let i=0;i<8;i++){
   const x=ref.generatePhrase(a,rows),y=dev.generatePhrase(b,rows)
   assert.deepEqual(x,y);n++;a=x.state;b=y.state
  }
  console.log(path,id,program,hash(a))
 }
}
console.log('Equal phrases',n)
