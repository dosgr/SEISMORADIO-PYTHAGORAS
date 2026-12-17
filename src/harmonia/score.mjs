// SPDX-License-Identifier: AGPL-3.0-only
// Original composition engine • Lykourgos Kekempanos (Λυκ) • DOS.GR
import {split,random,poem,timeline} from './poesis.mjs'
import {arrangeProgram} from '../genesis/performance.mjs'
import {catalog} from '../gaia/catalog.mjs'
import {design,field,songDesign} from '../gaia/score.mjs'
import {song} from '../gaia/lyrics.mjs'
import {atlasChannels,pitchSets,baseIds} from '../orchestra/atlas-catalog.mjs'
import {resonators} from '../orchestra/orchestra-catalog.mjs'
export const ids=[...baseIds,...Object.keys(atlasChannels),...Object.keys(catalog)]
const modes={ion:[0,2,4,5,7,9,11],dor:[0,2,3,5,7,9,10],aeo:[0,2,3,5,7,8,10],mix:[0,2,4,5,7,9,10],lyd:[0,2,4,6,7,9,11],hij:[0,1,4,5,7,8,10],har:[0,2,3,5,7,8,11],phr:[0,1,3,5,7,8,10]}
const home={
 ambient:['piano','harp','cello','strings'],space:['glass','pluck','bass','orbit'],
 symphony:['violin','harp','cello','horn'],traditional:['clarinet','santouri','laouto','violin'],
 bouzouki:['bouzouki','guitar','bass','baglamas'],universal:['piano','harp','cello','violin']}
const sum=a=>a.reduce((x,y)=>x+y,0)
const mod=(a,b)=>(a%b+b)%b
const seq=s=>[...s].map(Number)
export function plan({id,rows,seed,seconds=300,q=1,language='',program='original',edition,theme=-1,attempt=0,speed=1,custom}){
 if(!ids.includes(id)||!rows.length||![180,300,600,900].includes(seconds)||![0,1,2,3].includes(q))throw Error('Invalid score')
 const p=catalog[id],a=atlasChannels[id],d=p&&design(p),group=p?.group
 const avg=k=>sum(rows.map(r=>r.normal[k]??.5))/rows.length
 const energy=avg('energy'),colour=avg('brightness'),pulse=avg('pulse'),direction=avg('direction')
 let key=seed>>>0
 for(const ch of id+rows.map(r=>r.sha256).join(''))key=Math.imul(key^ch.charCodeAt(0),16777619)>>>0
 const modern=edition===4,streams=modern&&split(seed,id,rows,attempt)
 if(modern)key=streams.music
 let s=key
 const orchestra=modern&&random(streams.orchestra),geo=modern&&random(streams.geometry)
 const draw=modern?random(key):n=>((s=(Math.imul(s,1664525)+1013904223)>>>0)>>>8)%n
 const grand=group==='grand',lang=(p?.festive&&language)||p?.language||(grand?language:'')
 const jazz=/jazz|blues/.test(id),rock=id==='rock'||d?.drive,folk=/bouzouki|traditional|greekFolk/.test(id)||group==='songs'&&p.i<10
 const calm=a?.category==='relax'||/^(ambient|space|sleep|meditation|earth|chimes)$/.test(id)||group==='nature'||id.endsWith('-ambient')
 const orchestral=grand||/symphony|chamber|classical|cinematic|opera/.test(id)
 const parts=[...(d?.parts||a?.orchestras?.[draw(a.orchestras.length)]||home[id])]
 if(id==='rock')parts.splice(0,4,'guitar','piano','bass','drums')
 if(grand)parts.push('horn','strings','timpani')
 const [lead,keys,low,other]=parts
 const groups=d?.groups||a?.meters?.[draw(a.meters.length)]||(id==='traditional'?[3,2,2]:[1,1,1,1])
 const rate=d?.bpm||(a?.bpm?(a.bpm[0]+a.bpm[1])/2:id==='traditional'?165:calm?58:orchestral?86:100)
 if(!Number.isFinite(speed)||speed<.8||speed>2)throw Error("Tempo")
 const bpm=rate*(.93+.14*pulse)*({sleep:.78,meditation:.87,wind:1.07}[program]||1)
 const count=Math.max(modern&&lang?custom?.lines&&!custom.complete?Math.max(22,custom.lines.length+4):({180:custom?25:22,300:custom?28:22,600:custom?40:22,900:custom?56:22}[seconds])+({180:2,300:2,600:3,900:5}[seconds])*Math.max(0,(custom?.lines?.length||0)-4):16,Math.round(seconds*bpm/60/sum(groups)/2))
 const spanSeconds=custom?Math.max(seconds,count*2.9):seconds
 const unit=spanSeconds/count,bar=unit/2,tempo=sum(groups)*60/bar
 const set=a?.sets?.[(draw(a.sets.length)+Math.floor(3*colour))%a.sets.length]
 const scale=pitchSets[set]?.map(x=>x/100)??modes[d?.scale??(folk?'hij':colour>.52?'lyd':'aeo')]
 const tonic=55+draw(7),path=d?.path?.slice()||seq(jazz?id==='blues'?'000033004300':'14250340':rock?'05360354':calm?'00553320':folk?'01403040':'05231440')
 if(modern&&path.length>3){const j=1+draw(path.length-2);path[j]=(path[j]+1+Math.floor(4*energy)+draw(2))%7}
 const motif=d?.motif?.slice()||seq(['02453210','04235642','21024532','02467542'][draw(4)])
 motif[1]=Math.min(5,draw(3)+Math.round(direction*2));motif[5]=3+draw(4)
 if(modern)motif[3]=2+geo(4)
 const answer=motif.map((_,i)=>Math.max(-1,5-motif[7-i]))
 if(modern&&(!Number.isInteger(theme)||theme< -1||theme>=200))throw Error('Theme')
 const vocal=lang&&modern?poem({festive:p?.festive,streams,lang,index:p?.festive&&lang==='el'?1:grand?(lang==='el'?1:22):p.i,seconds,unit,energy,pulse,colour,direction,theme,custom,tonic,scale,motif}):lang?song(key,lang,lang==='el',p&&songDesign(p)):null
 const grid=modern&&vocal?timeline(vocal,count,pulse):null
 if(vocal&&!modern)for(const [i,line] of vocal.lines.entries())for(const [j,x] of line.syllables.entries()){
   x.note+=tonic-vocal.key
   x.beats=Math.round(x.beats*Math.min(1.25,unit/4.6)*(j===2||j===5?1.06:.92)*40)/40
 }
 const shape=lang?'intro verse verse refrain interlude verse verse bridge solo refrain refrain finale':
 calm?'intro verse interlude bridge verse solo refrain interlude finale':
 jazz?'intro verse verse solo bridge solo refrain verse finale':
 orchestral?'intro verse bridge interlude solo bridge refrain verse finale':'intro verse verse interlude bridge solo refrain verse finale'
 const sections=shape.split(' '),frames=[]
 let verse=0,chorus=0,previous=0
 const bend=(direction-.5)*.11
 const boundaries=Array.from({length:count+1},(_,i)=>spanSeconds*(i/count+bend*Math.sin(2*Math.PI*i/count)/Math.PI))
 for(let i=0;i<count;i++){
  const u=i/count,ix=Math.floor(u*sections.length),section=grid?.[i].section??sections[ix],pos=grid?.[i].pos??i-Math.ceil(ix*count/sections.length)
  const intro=section==='intro',last=i===count-1,returning=u>.78,peak=section==='refrain',solo=section==='solo',bridge=section==='bridge'
  const duration=boundaries[i+1]-boundaries[i],b=duration/2,beat=b/sum(groups)
  const line=grid?grid[i].line:!vocal||last?-1:peak?[4,5,10,5][chorus++%4]:section==='verse'?[0,1,2,3,6,7,8,9][verse++%8]:bridge?[10,11][pos%2]:-1
  const level=(.81+energy*.26)*(intro?.52+.33*pos*sections.length/count:last?.68:peak?1.12:bridge?.72:section==='finale'?.78:solo?1:.92)*(program==='sleep'?.72:1)
  const notes=[]
  const degree=k=>tonic+12*Math.floor(k/scale.length)+scale[mod(k,scale.length)]
  const add=(instrument,role,pitch,time,len,v,pan,more={})=>{
   if(!instrument||time>=duration-.04)return
   const row=rows[(notes.length+i)%rows.length],variant=modern?orchestra(3):draw(3)
   const sustain=/violin|cello|clarinet|horn|flogera|strings/.test(instrument)
   const sound=Object.hasOwn(resonators,instrument)?{instrument:'resonator',material:instrument}:{instrument}
   notes.push({...sound,role,pitch:Math.round(pitch),cents:100*(pitch-Math.round(pitch)),time,duration:Math.min(duration-time,len),velocity:Math.min(107,Math.round(v*level)),pan,variant,
   slide:role==='lead'&&len>.3?(folk?-30:sustain?-14:-3):0,vibrato:sustain?5+variant:folk&&len>.4?4:0,station:row.id,source:row.sha256,...more})
  }
  for(let m=0;m<2;m++){
   const t=m*b,k=i*2+m
   if(last&&m){
    // A held note cannot sustain a short pizzicato sample. Let the player
    // answer with a decelerating broken chord and a final tonic.
    if(group==='songs'&&['bouzouki','baglamas','tzouras','pluck','guitar','glass'].includes(lead)){
     for(const [j,x] of [4,2,0].entries()){
      add(keys,'harmony',degree(x),b*(1+[0,.21,.51][j]),b*.36,52-j*3,.22)
      add(lead,'lead',degree(x),b*(1+[.02,.24,.55][j]),b*.35,68-j*3,-.17)
     }
    }
    break
   }
   const root=last?0:i===count-2?4:bridge?[3,5,1,4][k%4]:peak?[0,3,5,4][k%4]:path[(returning?pos*2+m:k)%path.length]
   const length=last?b*1.65:b
   const bass=degree(root)-12-(root>4?12:0)
   add(low,'bass',bass,t,length*.91,calm?43:58,-.06)
   const harmony=jazz?[2,6,4]:[2,4,0]
   for(let j=0;j<(q?3:2);j++){
    const off=last?.035*j:calm?j*b*.24:jazz?b*(m?.42:.16)+.023*j:folk?b*(.24+j*.24):b*j/4
    add(keys,'harmony',degree(root+harmony[j]-(root>=4?scale.length:0)),t+off,length*(calm?.65:jazz?.32:.44),j?43:51,.24+j*.06)
   }
   if(q>=2&&other&&other!=='drums'&&!intro&&!/daouli|Drum/.test(other))add(other,'counter',degree(root+2)-12,t+.032,length*.86,peak?57:39,.48)
   if(q===3&&orchestral&&peak)add('strings','texture',degree(root+4),t,b*.97,39,-.56)
   if(!last&&!intro&&program!=='sleep'){
    if(jazz)for(let j=1;j<4;j++)add(low,'walk',bass+[0,4,7,m?10:9][j],t+j*b/4,b*.19,46,.04)
    if(rock)for(let j=0;j<8;j++){
     if((j+pos)%5===4)continue
     add('guitar','riff',bass+(j===6?3:0),t+j*b/8,b*.09,65,-.42)
     if(q&&j%2===0)add('guitar','riff',bass+7,t+j*b/8+.009,b*.12,53,.42)
    }
    const groove=d?.groove||(rock?'K.hSKKSh':jazz?'h.hh.sh.h.hh':parts.includes('drums')?'K.h.S.h.':'')
    for(const [j,h] of [...groove].entries())if(h!=='.'&&(q||h!=='h'))add('drums','rhythm',({K:36,h:42,S:39,s:39})[h],t+b*j/groove.length,.16,({K:72,h:34,S:60,s:40})[h],.09)
    if(phaseDrum(other))add(other,'rhythm',48,t,.24,47,.05)
   }
   const theme=(bridge||solo&&!returning)?answer:motif
   const steps=last?1:calm?1+draw(2):line>=0?2:solo?5+draw(3):intro&&folk?5:4
   for(let j=0;j<steps;j++){
    if(!last&&j&&((pos+m)%4===3&&j===steps-1||draw(16)===0))continue
    const l=(m*4+j+(solo?draw(4):0))%8
    let x=last?0:j===0?root+(peak?2:0):theme[l]+(pos%3===1?2:0)
    if(!last&&m&&j===steps-1&&pos%2)x=pos%4===3?0:1
    while(x-previous>5)x-=scale.length
    while(previous-x>5)x+=scale.length
    x=last?0:Math.max(-2,Math.min(9,x));previous=x
    const swing=jazz&&j%2?.28:modern&&j%2?.018*(streams.music%6):0
    const time=t+(j+swing)*b/steps+(j?Math.sin(j/steps*Math.PI)*(intro&&folk?.084:.013):.009)
    const ins=m&&pos%3===2&&q?keys:lead
    const len=last?b*1.56:b/steps*(j===steps-1?.69:calm?1.04:rock?.63:.94)
    if(folk&&q&&j&&len>.38&&draw(5)===0)add(ins,'grace',degree(x-1),time-.069,.067,46,-.19)
    add(ins,'lead',degree(x)+(peak&&q>=2&&pos%3===1?12:0),time,len,(line>=0?36:joint(calm,solo))+(j?0:7)+draw(7),-.22,{articulation:folk&&len>.76?'tremolo':'normal'})
    if(q>=2&&orchestral&&j%2&&!intro&&line<0)add(keys,'answer',degree(4-x),time+.025,len*.8,44,.3)
   }
  }
  if(id.startsWith('gaia-christmas-')){
   for(let j=0;j<(calm?1:2);j++){
    const x=(i+j+Math.floor(pulse*6))%5
    add(j?'bronze':'glassBell','star',degree(x)+12,b*j,b*.68,j?39:51,.46-j*.92)
    if(orchestral&&!lang){add('strings','texture',degree(x),b*j,b*.96,43,-.35);if(q<2)add('horn','answer',degree(x-2),b*j+.04,b*.76,42,.35)}
    if(id.endsWith('traditional'))for(let h=1;h<=3;h++)add('woodBell','chime',degree(x+h)+12,b*j+h*beat,b*.12,34,-.4+.22*h)
   }
  }
  const clips=field[id]
  if((group==='birds'||group==='animals'||grand)&&!last&&draw(5)!==0){
   const bird=grand?i%2===0:group==='birds'
   add('call','colour',bird?89:57,duration*(.05+draw(45)/100),1,49,.24,{cue:true,bird,species:grand?bird?4:7:bird&&p.i===11?draw(11):p.i})
  }
  if(group==='nature'||grand)add('soundscape','texture',48,0,duration,32,0,{cue:true,scene:id})
  if(group==='voices'||grand)for(const n of notes.filter(n=>n.role==='lead'))add('voices','colour',n.pitch,n.time,n.duration+.3,63,0,{cue:true})
  notes.sort((a,b)=>a.time-b.time)
  frames.push(arrangeProgram({genre:p?.base||id,lead,arrangement:id,gaia:p?.id,program,tonic,index:i,duration,sources:rows.map(r=>r.id),notes,degreeCents:scale.map(x=>100*x),
   mapping:{energy,colour,pulse,direction},plan:[0,1].map(()=>({bpm:+(tempo*unit/duration).toFixed(2),beatGroups:groups,duration:b})),section,line,lyric:vocal?.lines[line]?.text,clip:clips?.[i%clips.length],offset:boundaries[i]},program))
 }
 const title=vocal?.title||vocal?.lines[4].text||['Pelagos','Nostos','Iris','Aeolia','Selene','Thalassa','Orion','Helix'][key%8]+' · '+key.toString(36).toUpperCase()
 if(speed!==1){
  for(const f of frames){
   f.offset/=speed;f.duration/=speed
   for(const n of f.notes){n.time/=speed;n.duration/=speed}
   for(const b of f.plan){b.bpm*=speed;b.duration/=speed}
  }
  for(const line of vocal?.lines||[])for(const s of line.syllables)s.beats/=speed
 }
 return {length:spanSeconds/speed,frames,parts,tonic,groups,scale,tempo:tempo*speed,title,vocal,p,rock,calm,jazz,orchestral,meta:{id,rows,seed,seconds,q,language,program,...(modern?{edition,theme,attempt,speed,custom}:{})}}
}
function joint(calm,solo){return calm?60:solo?77:69}
function phaseDrum(id){return id==='daouli'||id==='frameDrum'}
