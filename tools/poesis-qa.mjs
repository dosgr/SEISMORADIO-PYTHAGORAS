import fs from 'node:fs'
import assert from 'node:assert/strict'
import {plan} from '../src/harmonia/score.mjs'
import {song} from '../src/gaia/lyrics.mjs'
import {catalog} from '../src/gaia/catalog.mjs'
import {shortStems,words,rhyme,scan,split,poem} from '../src/harmonia/poesis.mjs'
import {subjects,moves,endings} from '../src/harmonia/images.mjs'
const rows=JSON.parse(fs.readFileSync('QA/harmonia/windows.json'))
for(const lang of process.argv.slice(2)){
 const ids=Object.keys(catalog).filter(id=>catalog[id].language===lang)
 const l=lang==='el'?0:1,lex=new Set(),titles=new Set(),sets=new Set(),choruses=new Set(),topics=new Set(),phrases=new Set(),legacy=new Set(),oldTitles=new Set(),oldLines=new Set(),oldRefrains=new Set()
 const metric={},schemes={},targets={},ms=[]
 let count=0,fit=0,short=0,matched=0,rhymed=0,grammar=0,compatible=0,repeated=0,alias=0,expected=0
 const subjectsByLength=subjects.map(x=>x[l]).sort((a,b)=>b.length-a.length)
 for(let i=0;i<1024;i++){
  const a=song(i,lang,true).lines.map(x=>x.text)
  legacy.add(a.join('|'));oldTitles.add(a[4]);oldRefrains.add([4,5,10,5].map(j=>a[j]).join('|'));a.forEach(x=>oldLines.add(x))
 }
 for(let i=0;i<10000;i++){
  const id=ids[i%ids.length],opts={id,rows,seed:i,seconds:300,q:1,edition:4}
  const before=performance.now(),s=plan(opts),v=s.vocal
  ms.push(performance.now()-before)
  assert.equal(s.frames.length,s.frames.filter(x=>x.duration>0).length)
  const text=v.lines.map(x=>x.text),key=text.join('|')
  if(i<1000){
   const b=plan({...opts,seed:i+1024})
   if(b.vocal.lines.map(x=>x.text).join('|')===key)alias++
   if(i<50)assert.deepEqual(plan(opts),s)
  }
  for(const a of v.arc)assert(text.includes(a))
  assert.equal(text.at(-1),v.arc.at(-1))
  assert.equal(s.frames.filter(f=>f.section==='refrain').length,8)
  const chorus=v.lines.filter(x=>x.role==='refrain').map(x=>x.text).join('|')
  titles.add(s.title);sets.add(key);topics.add(v.theme);choruses.add(chorus)
  repeated+=text.length-new Set(text).size
  schemes[v.scheme]=(schemes[v.scheme]||0)+1
  const quatrain=v.blocks.filter(x=>x.name==='verse').at(-1).ids.map(j=>text[j])
  if(v.scheme!=='free'){
   const r=quatrain.map(x=>rhyme(x,lang))
   rhymed++
   if(r.every((x,j)=>r.every((y,k)=>(x===y)===(v.scheme[j]===v.scheme[k]))))matched++
  }
  for(const [j,x] of v.lines.entries()){
   const n=x.syllables.length
   metric[n]=(metric[n]||0)+1
   const target=v.target
   if(quatrain.includes(x.text)){const item=targets[target]??={total:0,exact:0,near:0};item.total++;if(n===target)item.exact++;if(Math.abs(n-target)<=1)item.near++}
   count++;if(n>=5&&n<=15)fit++
   if(x.syllables.some(y=>y.beats<.15))short++
   assert.equal(scan(x.text,lang).length,n)
   const f=s.frames.find(y=>y.line===j)
   if(x.syllables.every(y=>Number.isFinite(y.note)&&y.beats>0)&&x.syllables.reduce((a,b)=>a+b.beats,0)<=f.duration-.14)compatible++
   words(x.text).forEach(w=>lex.add(w));phrases.add(x.text)
   if([2,3,6,12,13,14,15].includes(j)){
    expected++
    const lower=x.text.toLowerCase()
    const matches=subjectsByLength.filter(z=>lower.includes(z.toLowerCase()+' '))
    if((l===0&&shortStems.some(z=>endings.flat().some(t=>x.text===z+" "+t[l])))||matches.some(start=>moves.some(z=>endings.flat().some(t=>lower.endsWith(start.toLowerCase()+' '+z[l]+' '+t[l])))))grammar++
   }
  }
 }
 ms.sort((a,b)=>a-b)
 const out={lang,n:10000,ids,preview:{titles:oldTitles.size,lines:oldLines.size,sets:legacy.size,choruses:oldRefrains.size},titles:titles.size,sets:sets.size,choruses:choruses.size,topics:topics.size,surfaceWords:lex.size,distinctLines:phrases.size,intraDuplicates:repeated,collisionsPlus1024Per1000:alias,generatedLines:count,syllables5to15:fit,under150ms:short,scoreFit:compatible,slotChecks:expected,slotMatches:grammar,metric,targets,schemes,rhymed,matched,meanMs:ms.reduce((a,b)=>a+b)/ms.length,p95Ms:ms[9500],peakProcessKiB:process.resourceUsage().maxRSS}
 fs.writeFileSync('QA/poesis/'+lang+'.json',JSON.stringify(out,null,2))
 fs.writeFileSync('QA/poesis/'+lang+'-used.txt',[...lex].sort().join('\n'))
 console.log(out)
}
