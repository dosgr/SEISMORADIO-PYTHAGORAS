import {snapshots} from '../app/future/agent/archive.mjs'
import {ids,plan} from '../app/src/harmonia/score.mjs'
import {catalog} from '../app/src/gaia/catalog.mjs'
import {writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const groups=await snapshots(),rows=groups.priority
writeFileSync('qa/rows.json',JSON.stringify(groups))
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
const all=[]
for(let id of ids){
 const seen=new Set(),el=new Set()
 for(let n=0;n<25;n++){
 const args={id,edition:4,seconds:180,seed:437,speed:2**((n-8)/(n>8?16:32))}
 for(let j=0;j<2;j++){
 const data=j?groups.global:rows
 const s=plan({...args,rows:data})
 if(!s.frames.every(f=>f.notes.every(v=>Number.isFinite(v.pitch+v.duration+v.time))))throw Error(id)
 const stamp=digest(s.frames.map(f=>[f.duration,f.notes.map(a=>[a.pitch,a.time,a.duration,a.velocity])]))
 if(j===0)seen.add(stamp)
 else if(!seen.has(stamp))el.add(n)
 }
 }
 all.push([id,seen.size,el.size])
}
writeFileSync('qa/plans.json',JSON.stringify(all));console.log(ids.length,all.filter(x=>x[2]<25).length)
