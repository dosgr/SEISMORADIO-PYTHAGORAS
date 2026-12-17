import {catalog} from '../app/src/gaia/catalog.mjs'
import {design} from '../app/src/gaia/score.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const ids='app/src/gaia/ids.json',file='app/docs/GAIA-CHANNELS.csv',keys=JSON.parse(readFileSync(ids)),base=readFileSync(file,'utf8').trimEnd().split(/\r?\n/)
for(const p of Object.values(catalog).filter(p=>p.id.startsWith('gaia-christmas-'))){
 const d=design(p),k='atlas:'+p.id
 if(!keys.includes(k)){
  keys.push(k)
  base.push(['atlas',p.id,'christmas',p.el,p.en,p.base,p.id,d.bpm,d.groups.join('+'),d.scale,d.parts.join(' ')].join(','))
 }
}
const prev=JSON.parse(readFileSync('../final/app/src/gaia/ids.json'))
if(keys.length!==132||new Set(keys).size!==132||!prev.every((v,i)=>keys[i]===v))throw Error('catalog')
writeFileSync(ids,JSON.stringify(keys));writeFileSync(file,base.join('\r\n')+'\r\n')
console.log('catalog',keys.length,'RC2 order kept',prev.length)
