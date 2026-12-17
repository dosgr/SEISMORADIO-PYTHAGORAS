// SPDX-License-Identifier: AGPL-3.0-only
import {prefixes,detail,themes,styles,arcs,subjects,moves,endings,memory,response,moods} from './images.mjs'
import {spoken,single,fallback} from '../genesis/diction.mjs'
import {poems,dictionary} from '../genesis/stanzas.mjs'
import phones from './phones.mjs'
import {carol,winterLex} from '../genesis/carols.mjs'
export {themes}
export function hash(str){
 let a=2166136261
 for(const x of str)a=Math.imul(a^x.charCodeAt(0),16777619)
 a=Math.imul(a^(a>>>16),0x85ebca6b);a=Math.imul(a^(a>>>13),0xc2b2ae35)
 return (a^(a>>>16))>>>0
}
export function split(seed,id,rows,attempt=0){
 const base=[seed>>>0,id,...rows.map(x=>x.sha256+'|'+['energy','brightness','pulse','direction'].map(k=>x.normal?.[k]??.5).join(',')),attempt].join('|')
 return Object.fromEntries('music lyrics title orchestra voice theme geometry'.split(' ').map(k=>[k,hash(base+'|'+k+(['lyrics','theme'].includes(k)?rows.map((r,i)=>[r.windowStart,r.normal.transients,Math.abs(r.normal.energy-rows[(i+1)%rows.length].normal.energy)]).join(';'):''))]))
}
// xoshiro128** with four independently mixed words
export function random(seed){
 const rot=(x,k)=>x<<k|x>>>(32-k)
 let [a,b,c,d]=[0,1,2,3].map(i=>hash(seed+':'+i))
 return n=>{
  const r=Math.imul(rot(Math.imul(b,5),7),9)>>>0,t=b<<9
  c^=a;d^=b;b^=c;a^=d;c^=t;d=rot(d,11)
  return Math.floor(r/4294967296*n)
 }
}
export const words=text=>spoken(text).normalize('NFC').toLowerCase().match(/\p{L}+/gu)||[]
export function scan(text,lang,lex={}){
 const el=lang==='el',out=[]
 for(const word of words(text)){
  let ipa=single(word)||phones[word]||lex[word]||winterLex[word]||dictionary[word]||fallback(word)
  if(el)ipa=ipa.replace(/[ɛæɜəɚA]/g,'e').replace(/[ɑʌIW]/g,'a').replace(/[ɪY]/g,'i').replace(/[ɔQO]/g,'o').replace(/ʊ/g,'u').replace(/ɹ/g,'r').replace(/ʧ/g,'ts').replace(/ʤ/g,'dz')
  if(typeof ipa!=='string')throw Error('Missing • '+word)
  const v=Array.from(ipa.matchAll(el?/[aeiou]/g:/[aeiouɛɪæʌɑɔəɚɜʊAIWYQO]/g),x=>x.index)
  if(!v.length)throw Error(word)
  const cuts=v.map((p,j)=>j?Math.max(v[j-1]+1,p-(ipa[p-1]==='ˈ'?2:1)):0)
  v.forEach((p,j)=>out.push({ipa:(out.length&&!j?' ':'')+ipa.slice(cuts[j],cuts[j+1]),stress:ipa[p-1]==='ˈ',word}))
 }
 return out
}
export function rhyme(text,lang){
 const ip=phones[words(text).at(-1)],s=ip.slice(ip.lastIndexOf('ˈ')+1).replaceAll('ˌ','')
 return s.replace(/^[^aeiouɛɪæʌɑɔəɚɜʊAIWYQO]+/,'')
}
const lengths=['el','en'].map((lang,l)=>prefixes.map(x=>[x[l],scan(x[l],lang).length]))
export const shortStems=['Φως κυλά','Φως περνά','Φως ανθεί','Φως γυρνά','Φως ξυπνά','Φως πετά','Σκιά ζει','Φως χορεύει','Φως ταξιδεύει','Ήχος περνά','Καπνός περνά','Παλμός χτυπά','Σκιά μιλά','Φωνή μιλά','Φωνή γυρνά','Καρδιά χτυπά','Ήχος σβήνει','Χρόνος κυλά','Η γη ζει','Η γη ξυπνά','Το φως ζει','Η γη πια ζει','Η καρδιά ζει','Ο ήχος ζει','Το φως περνά','Η σκιά ζει','Το φως κυλά','Η γη ανθεί']
export function poem({festive,streams,lang,index,seconds,unit,energy,pulse,colour,direction,theme=-1,custom,tonic,scale,motif}){
 const el=lang==='el',l=el?0:1,draw=random(streams.lyrics),topic=random(streams.theme),sing=random(streams.voice),titleDraw=random(streams.title)
 const style=styles[index],pool=style[0][0].split(' ').map(Number)
 const family=theme<0?pool[(topic(4)+Math.floor(energy*3+colour*2))%4]:Math.floor(theme/10)
 const number=theme<0?family*10+topic(10):theme
 const image=themes[family][1+number%10][l],scene=style[1+draw(2)][l],arc=arcs[family].map(x=>x[l])
 const mood=([1,4,7].includes(family)?2:[6,18].includes(family)?0:energy>.56?1:colour<.4?2:0)+(topic(3)===0?1:0)
 const pick=a=>a[draw(a.length)][l],used=new Set(),lines=[],blocks=[]
 const target=Math.min(unit<5?10:unit<6?12:15,[6,8,10,12,15][(index+Math.round(pulse*3)+draw(2))%5])
 const scheme=['AABB','ABAB','ABBA','free'][draw(4)]
 const cast=([12,13,15,16].includes(index)?'am_michael':[19,20,21].includes(index)?'bf_emma':[18,23].includes(index)?'bm_george':'af_heart')
 function line(text,role,i){
  const syllables=scan(text,lang,custom?.lex),n=syllables.length
  const weights=syllables.map((x,j)=>1+(/^[οηή]$/.test(x.word)?.32:0)+(x.stress?.35:0)+(j===n-1?.79:0)+(j%2?0:.08))
  const span=Math.min(unit*.72,n*(.31+.085*(1-pulse))+.23),total=weights.reduce((a,b)=>a+b)
  const shift=sing(3)-1
  let prev=2
  syllables.forEach((x,j)=>{
   const aim=j===n-1?(i%2?0:2):Math.min(6,Math.max(0,motif[(i+j)%8]+shift+(x.stress?1:0)+(role==='refrain'?1:0)))
   const deg=j===n-1?aim:Math.min(prev+2,Math.max(prev-2,aim))
   x.note=tonic+scale[deg%scale.length];prev=deg
   x.beats=Math.round(span*weights[j]/total*40)/40
  })
  const other=cast[1]==='m'?'af_heart':'bm_george'
  const voices=el?['el_solo']:role==='refrain'&&i===3?[cast,other,...['af_heart','bm_george','bf_emma','am_michael'].filter(x=>x!==cast&&x!==other)]:role==='refrain'&&i===1?[cast,other]:[role==='bridge'?other:cast]
  used.add(text)
  return lines.push({text,words:words(text),syllables,voices,role})-1
 }
 function block(name,arr){const ids=arr.map((x,i)=>line(x,name,i));blocks.push({name,ids});return ids}
 const hooks=memory.filter((_,i)=>[0,2,3,4,5,7,8].includes(i)).map(x=>x[l]+' '+image).filter(x=>scan(x,lang).length<=Math.min(15,Math.floor(unit*3.1)))
 const hook=hooks.length?hooks[draw(hooks.length)]:image
 const reply=response[mood].map(x=>x[l]),a=reply.splice(draw(4),1)[0],b=reply.splice(draw(3),1)[0]
 const title=custom?custom.lines[0]:[hook,scene+' · '+hook,hook+' · '+moods[mood][l],a+' · '+hook][titleDraw(4)]
 const available=endings.filter(([x,y])=>rhyme(x[l],lang)===rhyme(y[l],lang))
 const ends=available.slice()
 function pair(){if(!ends.length)ends.push(...available);return ends.splice(draw(ends.length),1)[0].map(x=>x[l])}
 const taken=new Set(),beginnings=new Set()
 const short=shortStems

 function brief(x){
  const tail=endings.flat().map(y=>y[0]).find(y=>x.endsWith(' '+y))
  const candidates=short.filter(y=>!beginnings.has(y)&&scan(y+' '+tail,lang).length===target)
  if(!candidates.length)return x
  const stem=candidates[hash(x+streams.lyrics)%candidates.length]
  beginnings.add(stem)
  return stem+' '+tail
 }
 function fit(x){
  const gap=target-scan(x,lang).length
  if(el&&target===6&&gap<0)return brief(x)
  if(gap<=0)return x
  const opts=lengths[l].filter(([p,n])=>n===gap&&!beginnings.has(p))
  if(!opts.length)return x
  const prefix=opts[hash(x+streams.lyrics)%opts.length][0]
  beginnings.add(prefix)
  return prefix+(gap>=4?', ':' ')+x[0].toLowerCase()+x.slice(1)
 }
 function phrase(end){
  let best,score=Infinity
  for(let k=0;k<15;k++){
   const j=draw(subjects.length)
   const verbs=[[0,1,2,4,9,14,15],[0,2,8,12,14,15,16],[1,2,8,12,14,16],[0,2,7,8,12,15],[0,2,8,14,15],[7,8,12,14,16],[1,2,8,13,15],[4,5,6,12,15,18],[1,3,4,12,16],[1,2,7,10,13],[3,4,13,17,18],[4,5,6,13,18],[1,4,9,13,15],[4,8,15,19],[3,6,9,13,17],[0,1,8,19],[1,2,13,16],[1,2,8,14,16],[4,7,10,18],[3,4,7,10,18],[4,5,6,12],[2,8,14,16],[4,5,8,16],[0,5,10,12],[0,1,2,13],[1,6,8,9],[4,5,17,19],[4,8,9,18],[4,5,8,19],[3,4,9,17]][j]
   const v=verbs[draw(verbs.length)]
   const start=subjects[j][l],verb=moves[v][l]
   const x=start+' '+verb+' '+end
   const gap=Math.abs(scan(x,lang).length-target)+(taken.has(start)?6:0)+(taken.has(verb)?4:0)
   if(!used.has(x)&&gap<score){score=gap;best=x}
  }
  if(!best)return phrase(end)
  taken.add(subjects.map(x=>x[l]).find(x=>best.startsWith(x+' ')));taken.add(moves.map(x=>x[l]).find(x=>best.includes(' '+x+' ')));used.add(best);return best
 }
 function stanza(){
  const [a,b]=pair()
  let [c,d]=pair()
  for(let tries=0;tries<12&&rhyme(a,lang)===rhyme(c,lang);tries++) [c,d]=pair()
  return ({AABB:[a,b,c,d],ABAB:[a,c,b,d],ABBA:[a,c,d,b],free:[a,c,pair()[0],pair()[1]]})[scheme].map(phrase).map(x=>scheme==='free'?x:fit(x))
 }
 if(custom?.lines&&!custom.complete){
  block('refrain',custom.lines)
  return {lines,blocks,lang,title,key:tonic,scale,theme:number,image,mood,scheme,target,arc,scene,streams,actor:'I',voiceSeed:streams.voice}
 }
 if(festive){
  const {out,hook}=carol(streams.lyrics,lang)
  block('verse',out.slice(0,4))
  const refrain=block('refrain',custom?.lines||hook)
  block('verse',out.slice(4,8))
  if(seconds>180)block('verse',out.slice(8,12))
  if(seconds>=600){block('verse',out.slice(12,16));blocks.push({name:'refrain',ids:refrain})}
  block('bridge',out.slice(16,18))
  blocks.push({name:'refrain',ids:refrain})
  block('finale',out.slice(18))
  return {lines,blocks,lang,title:hook[0],key:tonic,scale,theme:number,image,mood,scheme,target,arc,scene,streams,actor:'I',voiceSeed:streams.voice}
 }
 const opening=pair(),choice=(streams.lyrics+Math.floor(pulse*11+energy*19+direction*7)+index)%3
 const freshPair=poems[family].slice(2*l,2*l+2)
 const middle=choice===0?detail[family].map(x=>x[l]):freshPair
 block('verse',choice===1?[arc[0],scene,...opening.map(phrase)]:[scene,arc[0],...opening.map(phrase)])
 const chorus=block('refrain',custom?.lines?(custom.complete?[...custom.lines,...[hook,a,phrase(pair()[0]),b].slice(custom.lines.length)]:custom.lines):[hook,a,phrase(pair()[0]),b])
 const extra=seconds===900?6:seconds===600?3:seconds===300?1:0
 for(let j=0;j<extra;j++){
  if(j===Math.min(1,Math.floor(extra*direction*.99)))block('verse',[arc[1],...middle,reply[0]])
  block('verse',stanza())
  if(j%2===1)blocks.push({name:'refrain',ids:chorus})
 }
 if(!extra){
  block('verse',[arc[1],...middle,reply[0]])
  if(seconds/unit>=26)block('verse',stanza())
 }
 block('bridge',[reply[1],arc[2]])
 blocks.push({name:'refrain',ids:chorus})
 block('finale',[arc[3]])
 return {lines,blocks,lang,title,key:tonic,scale,theme:number,image,mood,scheme,target,arc,scene,streams,actor:'I',voiceSeed:streams.voice}
}
export function timeline(v,n,pulse){
 if(v.blocks.length===1){
  const ids=v.blocks[0].ids,m=ids.length,passes=Math.max(1,Math.floor((n-2)/(m+1))),out=Array.from({length:n},(_,i)=>({section:i===0?'intro':i===n-1?'finale':'interlude',line:-1,pos:i}))
  for(let k=0;k<passes;k++)ids.forEach((line,pos)=>{out[1+Math.floor(k*(n-2)/passes)+pos]={section:'refrain',line,pos}})
  return out
 }
 const pad=n-v.blocks.reduce((z,x)=>z+x.ids.length,0)
 if(pad<0)throw Error('Insufficient musical space')
 const frames=[],pause=(section,count)=>{for(let i=0;i<count;i++)frames.push({section,line:-1,pos:i})}
 const weights=v.blocks.map((x,j)=>!j?1.1:x.name==='bridge'?1.5:x.name==='finale'?.3:x.name==='refrain'?.45+pulse*.45:1)
 const sum=weights.reduce((a,b)=>a+b)+.7
 let cum=0,added=0
 for(const [j,{name,ids}] of v.blocks.entries()){
  cum+=weights[j]
  const until=Math.round(pad*cum/sum)
  pause(!j?'intro':name==='bridge'?'solo':'interlude',until-added);added=until
  ids.forEach((line,pos)=>frames.push({section:name,line,pos}))
 }
 pause('finale',pad-added)
 return frames
}
export function sheet(s,lrc=false){
 if(!lrc&&s.meta?.custom&&!s.meta.custom.complete)return s.meta.custom.original
 const stamp=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+(t%60).toFixed(2).padStart(5,'0')
 let out=lrc?'[ti:'+s.title+']\n':s.title+'\n',last=''
 for(const f of s.frames){
  if(!f.lyric){if(lrc&&last)out+='['+stamp(f.offset)+']\n';last='';continue}
  if(!lrc&&last!==f.section)out+='\n['+f.section+']\n'
  out+=(lrc?'['+stamp(f.offset+.055)+']':'')+f.lyric+'\n';last=f.section
 }
 return out
}
