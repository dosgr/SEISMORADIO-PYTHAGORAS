import {catalog} from './dev/src/gaia/catalog.mjs'
import {compose,design,field,songDesign} from './dev/src/gaia/score.mjs'
import {song,layout,lineParts} from './dev/src/gaia/lyrics.mjs'
import {extract,structure} from './dev/src/voyage/model.mjs'
import {interactive,geometryAnswer,geometryGrade} from './dev/src/voyage/challenges.mjs'
import {snapshots} from './dev/future/agent/archive.mjs'
import {strict as assert} from 'node:assert'
import fs from 'node:fs'
const ids=JSON.parse(fs.readFileSync('dev/src/gaia/neural/tokens.json'))
const lex=JSON.parse(fs.readFileSync('dev/src/gaia/neural/el-lexicon.json'))
const rows=(await snapshots()).priority
let counts={phrases:0,geometry:0,songs:0,min:Infinity,max:0}
for(const p of Object.values(catalog).filter(p=>p.group==='songs')){
 const d=songDesign(p)
 for(let seed=0;seed<8;seed++){
  const score=song(seed,p.language,true,d)
  let length=0
  for(const line of score.lines){
   for(const part of lineParts(line)){
    if(part.voice==='el_solo'){
     const text=line.words.map(x=>lex[x]).join(' ')
     assert.equal(text.replace(/iˈ(?=[ae])/g,'').match(/[aeiou]/g).length,6,text)
    }else for(const syl of part.syllables){
     assert([...syl.ipa].every(ch=>ch in ids),syl.ipa);assert(/[aeiouɛɪæʌɑɔəɚɜʊAIWYQO]/.test(syl.ipa),syl.ipa)
    }
   }
  }
  for(const [at,item]of layout.entries()){
   const f=compose(p,rows,at+11,seed,['original','wind','sleep','focus','meditation'][seed%5],{score,at})
   length+=f.duration
   assert(f.notes.every(x=>Number.isFinite(x.duration)&&x.duration>0&&x.time>=0&&x.time+x.duration<=f.duration+.001),p.id)
   if(item.line>=0)assert(f.notes.filter(x=>x.instrument==='neural').length>=6)
   const model=extract(f)
   assert(structure(model,p.base,1729).sequence.length>0)
   const c=interactive(model,{kind:['melody','copy','complete'][at%3],channel:p.base,difficulty:'master',seed:123})
   assert(geometryGrade(c,geometryAnswer(c)));counts.geometry++;counts.phrases++
  }
  counts.min=Math.min(counts.min,length);counts.max=Math.max(counts.max,length);counts.songs++
 }
 console.log(JSON.stringify({id:p.id,...d}))
}
console.log(JSON.stringify(counts))
