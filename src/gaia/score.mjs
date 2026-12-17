// SPDX-License-Identifier: AGPL-3.0-only
// Each score owns a mode, pulse grouping, degrees, root movement and ensemble.
import {arrangeProgram} from '../genesis/performance.mjs'
import {resonators} from '../orchestra/orchestra-catalog.mjs'
import {layout,lineParts} from './lyrics.mjs'
import {chart,arrange} from './arrangements.mjs'
const modes={ion:[0,2,4,5,7,9,11],dor:[0,2,3,5,7,9,10],aeo:[0,2,3,5,7,8,10],mix:[0,2,4,5,7,9,10],lyd:[0,2,4,6,7,9,11],hij:[0,1,4,5,7,8,10],har:[0,2,3,5,7,8,11],phr:[0,1,3,5,7,8,10]}
const plans={
 christmas:['116 33 ion 02454210 03450430 celesta harp pizzicato','90 22 ion 04265742 05341450 violin harp cello horn strings','134 22 mix 24654210 16251420 winterSax piano bass drums','54 33 lyd 04675420 00553340 glassBell harp strings'],
 voices:[
 '78 33 lyd 02467542 0345 violin harp cello','66 32 dor 02135420 0320 reedPipe harp cello',
 '98 22 mix 02435642 0354 clarinet piano bass','76 33 dor 03242010 0034 guitar piano bass',
 '58 222 phr 02031020 0103 flogera harp cello','92 322 ion 02456420 0543 flogera harp cello',
 '63 33 lyd 04675420 0524 glassBell bamboo cello','84 232 ion 02465321 0154 celesta harp strings',
 '69 223 hij 21043210 0310 clarinet laouto cello','80 22 dor 04653210 0534 horn harp cello',
 '62 322 hij 00121030 0001 reedPipe laouto cello','74 23 phr 04321210 0130 flogera woodBell cello',
 '105 332 har 00475674 0534 horn violin cello','86 33 har 23467542 0340 violin piano cello',
 '56 222 mix 02432120 0035 flogera harp cello','54 33 ion 42021020 0304 softReed harp cello'],
 animals:[
 '103 22 mix 00430240 0034 guitar piano bass','91 32 dor 42013432 1254 bronze piano bass',
 '62 33 aeo 02476520 0563 reedPipe harp cello','79 222 har 04035420 0534 horn timpani cello',
 '87 322 hij 01432140 0131 clarinet laouto cello','72 323 mix 00240320 0360 kalimba laouto cello',
 '116 33 dor 02402465 0653 violin harp cello','46 222 lyd 04765420 0523 glass piano bass',
 '108 232 lyd 26475342 0145 glassBell bronze cello','89 223 dor 03024120 0351 kalimba flogera cello',
 '112 322 mix 42453120 0346 bouzouki santouri laouto','94 23 ion 04242031 0541 celesta harp cello'],
 birds:[
 '108 232 dor 24576742 0354 flogera harp cello','128 22 lyd 46765432 1430 bronze piano bass',
 '116 332 mix 42403254 0634 reedPipe kalimba cello','52 32 aeo 42004210 0510 glass orbit bass',
 '88 33 ion 46532410 0540 clarinet piano cello','124 322 lyd 24675642 0254 flogera harp cello',
 '66 23 mix 42102100 0305 harp piano cello','135 223 dor 46576754 0635 clarinet santouri laouto',
 '83 22 ion 42423131 0434 flogera laouto santouri','104 323 dor 54316742 0243 violin celesta cello',
 '121 33 lyd 02467567 0531 glassBell ceramic cello','117 332 mix 04562341 0631 flogera kalimba cello'],
 nature:[
 '69 32 dor 42021240 0524 celesta harp cello','93 22 aeo 64243521 0564 piano bronze bass',
 '96 332 har 00764324 0154 horn timpani cello','54 322 phr 04001020 0100 reedPipe woodBell cello',
 '48 33 ion 02454320 0350 harp piano cello','65 222 mix 02464210 0630 flogera harp cello',
 '94 323 dor 04765431 0634 pluck orbit bass','60 23 lyd 24654201 0325 glassBell metalReed cello',
 '74 322 aeo 04267540 0560 glass orbit bass','91 33 mix 02345432 0356 flogera kalimba cello',
 '106 232 ion 20465421 0543 harp celesta cello','83 332 lyd 76543210 0523 violin harp cello',
 '62 223 dor 02403241 0365 flogera harp cello','104 322 hij 01454320 0134 bouzouki santouri laouto',
 '90 23 mix 02453240 0364 flogera santouri laouto','50 32 har 02416420 0514 glass piano bass',
 '97 323 dor 04253642 0356 kalimba bronze cello','67 222 phr 04742120 0130 violin harp cello'],
 grand:['84 22 har 02467542 0534 violin harp cello']
}
export function design(p){
 if(p.festive)return {...chart(11),bpm:92,parts:['celesta','piano','bass','drums'],scale:'ion',festive:true}
 if(p.group==='songs')return chart(p.i)
 const [bpm,meter,scale,motif,path,...parts]=plans[p.group][p.i].split(' ')
 return {bpm:+bpm,groups:[...meter].map(Number),scale,motif:[...motif].map(Number),path:[...path].map(Number),parts}
}
export function songDesign(profile){
 if(profile.group!=='songs')return null
 const d=design(profile)
 return {...d,intervals:[...modes[d.scale],12]}
}
export const field={
 'gaia-grand':['3-144827-A-11'],
 'gaia-cuckoo':['cuckoo-0','cuckoo-1'],
 'gaia-dogs':['1-100032-A-0','1-32318-A-0'],'gaia-drizzle':['2-87781-A-10'],'gaia-rain':['4-161127-A-10'],
 'gaia-sea':['2-125966-A-11'],'gaia-swell':['3-144827-A-11'],'gaia-surf':['4-167063-A-11']
}
const sum=a=>a.reduce((x,y)=>x+y,0)
const calls=[310,470,280,61,120,310,420,97,4300,116,5500,4550]
const birds=[2100,3480,940,397,1390,2980,380,3540,740,2100,1770,2350]
const durations=[.54,.76,2.7,4.2,2.6,1.4,1.36,3.7,.69,.82,4,.72]
export function compose(profile,inputs,index,seed,program,cycle=null){
 const d=design(profile),n=inputs.length,measure=k=>sum(inputs.map(r=>r.normal[k]??.5))/n
 const energy=measure('energy'),colour=measure('brightness'),pulse=measure('pulse'),direction=measure('direction')
 const trace=parseInt(inputs[index%n].sha256.slice(0,8),16)>>>0
 const song=cycle?.score,at=cycle?.at??0,section=song?layout[at]:null
 const scale=song?song.scale.slice(0,7):modes[d.scale],tonic=song?song.key:55+((seed^trace)>>>0)%7
 const beatGroups=d.groups,beats=sum(beatGroups)
 const speed=({wind:1.04,sleep:.74,meditation:.84,focus:1.08})[program]||1
 const bpm=d.groove?(song?song.bpm:Math.round(d.bpm*(.97+.06*pulse))):song?80:Math.round(d.bpm*(.92+.16*pulse)*speed)
 const unit=60/bpm,bar=beats*unit,bars=2,duration=bar*bars
 const degree=k=>tonic+scale[(k%7+7)%7]+12*Math.floor(k/7)
 const [solo,keys,low]=d.parts
 const notes=[],sources=inputs.map(i=>i.id)
 const add=(instrument,role,pitch,time,len,velocity,pan,extra={})=>{
  const row=inputs[notes.length%n]
  const sound=Object.hasOwn(resonators,instrument)?{instrument:"resonator",material:instrument}:{instrument}
  notes.push({...sound,role,pitch,time,duration:Math.min(len,duration-time),velocity:Math.round(velocity),pan,cents:0,slide:0,vibrato:role==='lead'?7:0,variant:(trace+index+notes.length)%3,station:row.id,source:row.sha256,...extra})
 }
 const flip=((seed^trace)>>>0)
 const rootIndex=(section?.line>=0?section.line:index)+(flip%5)
 const vocal=section?.line>=0?song.lines[section.line]:null
 const level=(.73+.33*energy)*(program==='sleep'?.72:1)
 for(let b=0;b<bars;b++){
  const root=section?.section==='finale'&&section.bar===1?0:d.path[(2*rootIndex+b)%d.path.length]
  const pos=b*bar
  if(d.groove)arrange(d,add,root,degree,pos,bar,section?.section,level,program)
  const path=program==='wind'?2:program==='meditation'?1:0
  add(low,'bass',degree(root)-12,pos,bar*.93,54*level,-.14)
  add(keys,'harmony',degree(root+2),pos,unit*1.7,49*level,.28)
  let beat=0
  for(const [j,g] of beatGroups.entries()){
   const t=pos+unit*beat
   add(keys,'pulse',degree(root+[4,2,0][(j+path)%3]),t,unit*.85,(42+13*colour)*level,.33)
   if(program!=='sleep')add(keys,'pulse',degree(root+2),t+unit*(g-.6),unit*.49,36*level,-.29)
   beat+=g
  }
  const sparse=program==='sleep'||program==='meditation'
  const steps=sparse?3:section?.section==='solo'?8:4
  for(let j=0;j<steps;j++){
   const k=b*4+j,offset=(index%4===3?7-k:k)+8
   let value=d.motif[(offset+(index>>2)%4+(flip>>>4)%8)%8]
   if(index%8===7&&b===1&&j===steps-1)value=0
   else if(j===2)value+=Math.round((direction-.5)*3)
   const start=pos+bar*(j+(j%2)*((flip>>>9)%6)*.024)/steps
   add(index%6===5&&j%2?keys:solo,vocal?'response':'lead',degree(value),start,bar/steps*(.63+.32*colour),(vocal?30:62)*level,-.21)
  }
 }
 if(vocal){
  for(const part of lineParts(vocal)){
   let time=.075
   for(const [si,syllable] of part.syllables.entries()){
    if(vocal.contour)time=vocal.contour[si]
    add('neural',part.voice===vocal.voices[0]?'lead':'harmony',syllable.note,time,syllable.beats,79,0,{cue:true,voice:part.voice})
    time+=syllable.beats
   }
  }
 }
 const group=profile.group,i=profile.i,grand=group==='grand'
 if(group==='animals'||group==='birds'||grand){
  const bird=grand?index%2===0:group==='birds'
  const species=grand?(bird?4:7):bird&&i===11?(trace+index)%11:i
  const pitch=Math.round(69+12*Math.log2((bird?birds:calls)[species]/440))
  const at=.12+unit*(trace%3)*.5
  add('call','colour',pitch,at,bird?1.27:durations[species],48,.2,{cue:true,bird,species})
 }
 if(group==='nature'||grand)add('soundscape','texture',undefined,0,duration,32,0,{cue:true,scene:profile.id})
 const lead=notes.filter(x=>x.role==='lead')
 if(group==='voices'||grand){
  let next=0
  for(const x of lead){
   if(x.time<next)continue
   next=x.time+(i===13?.55:i===15?1.9:1.04)
   add('voices','colour',x.pitch,x.time,Math.min(next-x.time,x.duration+.35),62,0,{cue:true})
  }
 }
 if(profile.id.startsWith('gaia-christmas-')){
   const swing=profile.id.endsWith('-jazz')
   if(swing)for(const n of notes)if(n.role==='lead'){
     if(n.time%unit>unit*.3)n.time=Math.min(duration-.05,n.time+.13*unit)
     n.slide=-22;n.vibrato=9
   }
   if(profile.id.endsWith('-symphony')){
    for(let j=0;j<2;j++){add('horn','answer',degree((index+j)%5),bar*j+.08,bar*.72,46,.32);add('strings','texture',degree(4),bar*j,bar*.95,32,-.32)}
   }
   for(let j=0;j<2;j++)add('glassBell','star',degree((index+j+flip)%5)+12,j*bar,bar*.75,47,.45-j*.9)
   if(swing)for(let j=0;j<8;j++)add('drums','rhythm',42,j*unit,.08,j%2?34:22,.26)
 }
 notes.sort((a,b)=>a.time-b.time)
 return arrangeProgram({genre:profile.base,lead:solo,arrangement:profile.id,gaia:profile.id,program,tonic,index,duration,sources,notes,
  degreeCents:scale.map(x=>100*x),mapping:{energy,colour,pulse,direction},plan:Array.from({length:bars},()=>({bpm,beatGroups,duration:bar})),
  section:section?.section,lyric:vocal?.text,line:section?.line,clip:field[profile.id]?.[index%field[profile.id]?.length]},program)
}
