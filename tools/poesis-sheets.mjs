import {plan} from '../src/harmonia/score.mjs'
import {sheet} from '../src/harmonia/poesis.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
for(const file of fs.readdirSync('tracks').filter(x=>x.endsWith('.json'))){
 const name='tracks/'+file.slice(0,-5),d=JSON.parse(fs.readFileSync(name+'.json'))
 const s=plan(d.meta);if(!s.vocal)continue
 for(const ext of ['txt','lrc']){
  const path=name+'.'+ext
  const txt=sheet(s,ext==='lrc')
  assert.deepEqual(txt.split('\n').slice(1),fs.readFileSync(path,'utf8').split('\n').slice(1))
  fs.writeFileSync(path,txt)
 }
 d.title=s.title;fs.writeFileSync(name+'.json',JSON.stringify(d,null,2))
}
