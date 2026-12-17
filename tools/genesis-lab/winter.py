exec(open('dev/update.py').read().split('for file in')[0])
patch('gaia/score.mjs',('const plans={',"""const plans={
 christmas:['116 33 ion 02454210 03450430 celesta harp pizzicato','90 22 ion 04265742 05341450 violin harp cello horn strings','134 22 mix 24654210 16251420 softReed piano bass drums','54 33 lyd 04675420 00553340 glassBell harp strings'],"""),(" if(p.group==='songs')"," if(p.festive)return {...chart(11),bpm:92,parts:['celesta','piano','bass','drums'],scale:'ion',festive:true}\n if(p.group==='songs')"),(" notes.sort((a,b)=>a.time-b.time)", """ if(profile.id.startsWith('gaia-christmas-')){
   const swing=profile.id.endsWith('-jazz')
   if(swing)for(const n of notes)if(n.role==='lead'&&n.time%unit>unit*.3)n.time=Math.min(duration-.05,n.time+.13*unit)
   for(let j=0;j<2;j++)add('glassBell','star',degree((index+j+flip)%5)+12,j*bar,bar*.75,47,.45-j*.9)
   if(swing)for(let j=0;j<8;j++)add('drums','rhythm',42,j*unit,.08,j%2?34:22,.26)
 }
 notes.sort((a,b)=>a.time-b.time)"""))
patch('gaia/lyrics.mjs',('const banks={',"""import {carol,winterLex} from '../genesis/carols.mjs'
import {scan} from '../harmonia/poesis.mjs'
const banks={"""),(' return {seed,key,scale,lines,lang,bpm}',""" if(d?.festive){
  const {out,hook}=carol(seed,lang)
  for(const [i,text] of [...out.slice(0,4),...hook,...out.slice(4,8)].entries()){
   const sy=scan(text,lang,winterLex)
   lines[i]={...lines[i],text,words:text.split(' '),syllables:sy.map((x,j)=>({...x,note:key+scale[j===sy.length-1?0:orders[(i+variant)%8][j%6]],beats:3.1/sy.length}))}
  }
 }
 return {seed,key,scale,lines,lang,bpm}"""))
patch('harmonia/poesis.mjs',('export {themes}',"import {carol,winterLex} from '../genesis/carols.mjs'\nexport {themes}"),('||dictionary[word]','||winterLex[word]||dictionary[word]'),('export function poem({streams,lang','export function poem({festive,streams,lang'),(' const opening=pair()',""" if(festive){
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
 const opening=pair()"""))
patch('harmonia/score.mjs',('lang=p?.language','lang=(p?.festive&&language)||p?.language'),('poem({streams,lang,index:grand?', "poem({festive:p?.festive,streams,lang,index:p?.festive&&lang==='el'?1:grand?"),("  const clips=field[id]", """  if(id.startsWith('gaia-christmas-')){
   for(let j=0;j<(calm?1:2);j++){
    const x=(i+j+Math.floor(pulse*6))%5
    add(j?'bronze':'glassBell','star',degree(x)+12,b*j,b*.68,j?39:51,.46-j*.92)
    if(orchestral&&!lang)add('strings','texture',degree(x),b*j,b*.96,43,-.35)
    if(id.endsWith('traditional'))for(let h=1;h<=3;h++)add('woodBell','chime',degree(x+h)+12,b*j+h*beat,b*.12,34,-.4+.22*h)
   }
  }
  const clips=field[id]"""))
patch('harmonia/live.mjs',("language=a.enableAI?", "language=catalog[id]?.festive?catalog[id].language:a.enableAI?"))
