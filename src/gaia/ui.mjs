// SPDX-License-Identifier: AGPL-3.0-only
import {displaySong} from './now.mjs'
import {baseIds,atlasChannels} from '../orchestra/atlas-catalog.mjs'
import {catalog,groups} from './catalog.mjs'
import {attach} from './mixer.mjs'
export function mountGaia({by,audio,root,params,entry,lang,mode,setVoyageMode}){
 const channel=by('channel'),engine=by('music-engine'),t=(el,en)=>lang()==='el'?el:en
 const key='gaia.3:'+root.pathname
 const read=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(key+k))??fallback}catch{return fallback}}
 const save=(k,value)=>{try{localStorage.setItem(key+k,JSON.stringify(value))}catch{}}
 const current=()=>engine.value+':'+channel.value
 const box=document.createElement('section')
 box.className='gaia'
 by('settings').before(box)
 const badge=document.createElement('div')
 badge.className='gaia-badge';badge.textContent='GAIA HARMONIA v4.0.0 — Natural Music Engine'
 document.querySelector('.intro h1').before(badge)
 const link=document.createElement('a');link.href=new URL('widgets/',root);link.target='_blank';link.rel='noopener'
 document.querySelector('.project-links').append(link)
 const credits=document.createElement('div');credits.className='gaia-credit'
 credits.innerHTML='<a href="https://pythagoras.dos.gr/" target="_blank" rel="noopener">Powered by SEISMORADIO PYTHAGORAS ∞</a> · Created by Lykourgos Kekempanos — Greece · <a href="https://dos.gr/" target="_blank" rel="noopener">dOs.Gr</a> · <a target="_blank" rel="noopener">Get this widget — FREE!</a>'
 const builder=credits.lastElementChild;builder.href=link.href
 const license=document.createElement('a')
 license.href=new URL('docs/GAIA-VOICES.md',root);license.textContent='VocalSet · Wilkins, Seetharaman, Wahl & Pardo · CC BY 4.0'
 license.target='_blank';license.rel='noopener'
 const fieldLicense=license.cloneNode()
 fieldLicense.href=new URL('docs/GAIA-FIELD.md',root);fieldLicense.textContent='ESC-10 · British Library · CC credits'

 let timer
 function monitor(profile){
  clearInterval(timer)
  if(!profile)return
  const strip=document.createElement('div')
  strip.className='gaia-score'
  const title=document.createElement('strong'),meta=document.createElement('span'),pitches=document.createElement('div')
  title.textContent=profile[lang()]
  pitches.setAttribute('aria-hidden','true')
  for(let i=0;i<12;i++)pitches.append(document.createElement('i'))
  strip.append(title,meta,pitches);by('gaia-info').after(strip)
  const song=document.createElement('p');song.className='gaia-live'
  strip.after(song)
  if(profile.group==='grand'){
   const label=document.createElement('label')
   label.textContent='AI Songs ∞ · Experimental'
   const select=document.createElement('select')
   for(const [v,name]of [['off',t('Χωρίς τραγούδι','Instrumental + choir')],['el','Ελληνικά · 74 MB'],['en','English · 100 MB']])select.add(new Option(name,v))
   select.value=audio.enableAI?(audio.nativeSolo?'el':'en'):'off'
   select.onchange=async()=>{
    audio.stopSinging();audio.enableAI=select.value!=='off';audio.nativeSolo=select.value==='el'
    refresh()
    if(audio.playing)await audio.start(profile.base)
   }
   label.append(select);song.after(label)
  }
  let previous
  const tick=()=>{
   if(document.hidden||!strip.getClientRects().length)return
   displaySong(audio,profile,lang(),song)
   const time=audio.context?.currentTime
   const f=listening()&&audio.produced.findLast(f=>f.start<=time&&time<f.end&&f.phrase.gaia===profile.id&&f.generation===audio.generation)
   if(previous!==f){
    previous=f
    const plan=f?.phrase?.plan?.[0]
    meta.textContent=plan?plan.beatGroups.join('+')+'   ·   '+plan.bpm.toFixed(1)+' BPM   /   '+(1+f.phrase.index):'∞'
   }
   const on=new Set()
   if(f)for(const n of f.phrase.notes)if(Number.isFinite(n.pitch)&&n.instrument!=='call'&&n.time<=time-f.start&&time-f.start<n.time+n.duration)on.add(n.pitch%12)
   for(let i=0;i<12;i++)pitches.children[i].classList.toggle('on',on.has(i))
  }
  tick();timer=setInterval(tick,matchMedia('(prefers-reduced-motion: reduce)').matches?1000:145)
 }
 const {levels,buses,music,preload}=attach(audio,entry,()=>by('gaia-info').textContent=t('Η πρόσθετη πηγή δεν φορτώθηκε','Additional audio unavailable'))
 audio.hLevels=levels
 let fav=read('stars',[]),recent=read('recent',[]),stats=read('time',{days:[],seconds:{}})
 const embed=params.get('widget'),category=params.get('group')
 const names=new Map()
 const button=(id,label)=>'<button type="button" id="g-'+id+'">'+label+'</button>'
 function choose(id){
  if(!id)return
  const [eng,value]=id.split(':')
  if(engine.value!==eng){engine.value=eng;engine.dispatchEvent(new Event('change'))}
  if([...channel.options].some(o=>o.value===value)){
   channel.value=value;channel.dispatchEvent(new Event('change'))
  }
 }
 function render(){
  const normalize=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();const q=normalize(by('g-search').value)
  const id=current(),list=by('g-list');list.replaceChildren()
  const choices=by('g-kind').value==='recent'?recent:by('g-kind').value==='stars'?fav:[...names.keys()]
  for(const code of choices){
   const text=names.get(code)
   if(text&&normalize(text).includes(q))list.add(new Option(text,code,false,code===id))
  }
  by('g-star').textContent=fav.includes(id)?'★':'☆';by('g-star').setAttribute('aria-pressed',String(fav.includes(id)))
  const all=Object.entries(stats.seconds).sort((a,b)=>b[1]-a[1])
  by('g-stats').textContent=Math.floor(all.reduce((s,[,v])=>s+v,0)/60)+t(' λεπτά · ',' min · ')+all.length+t(' κανάλια · ',' channels · ')+stats.days.length+t(' ημέρες',' days')+' · '+all.slice(0,3).map(([k])=>names.get(k)).join(', ')
 }
 function refresh(){
  badge.textContent=engine.value==='harmonia'?'GAIA HARMONIA v4.0.0 — Natural Music Engine':engine.value==='classic'?'GAIA HARMONIA v4.0.0   /   Classic Engine v2':'GAIA HARMONIA v4.0.0   /   Infinite Orchestra v3'
  link.textContent=t('Βάλτε το Σεισμοράδιο στην ιστοσελίδα σας — Δωρεάν!','Embed the Earth on your website — FREE!')
  link.search='?lang='+lang()
  builder.textContent=embed&&embed!=='full'?t('Αποκτήστε αυτό το widget — ΔΩΡΕΑΝ!','Get this widget — FREE!'):t('Αποκτήστε την εφαρμογή — ΔΩΡΕΑΝ!','Get this application for your website — FREE!')
  const profile=entry()
  if(profile&&profile.group!=='songs')preload()

  const sources=profile?.group==='grand'?['voices','animals','birds','nature',...(audio.enableAI?['songs']:[])]:profile?.id==='gaia-christmas-symphony'?['voices']:profile&&profile.group!=='christmas'?[profile.group]:[]
  const labels={songs:t('Τραγούδι AI','AI singing'),music:t('Μουσική','Music'),voices:t('Φωνές','Voices'),animals:t('Ζώα','Animals'),birds:t('Πουλιά','Birds'),nature:t('Φύση','Nature')}
  const details=profile?.group==='songs'?(profile.language==='el'?'Ελληνικά · Solo':'English · Solo / Duet / Choir'):profile?(profile.group==='voices'?'VocalSet · '+t('φωνήεντα','vowels'):profile.group==='grand'?'VocalSet + '+t('κύματα και σύνθεση','waves and synthesis'):t('Συνθετική προσομοίωση','Synthesized sound'))+' · GAIA':''
  box.innerHTML='<div id="gaia-info" role="status">'+details+'</div><div class="g-row">'+button('star','☆')+button('back',t('Προηγούμενο','Previous'))+button('random',t('Τυχαίο','Shuffle'))+'<span id="g-now"></span></div><details id="g-more"><summary>MY GAIA ∞ · '+t('Αναζήτηση και αγαπημένα','Search and favorites')+'</summary><input type="search" id="g-search"><select id="g-kind"><option value="all">'+t('Όλα','All')+'</option><option value="stars">'+t('Αγαπημένα','Favorites')+'</option><option value="recent">'+t('Πρόσφατα','Recent')+'</option></select><select id="g-list" size="5"></select><p id="g-stats"></p>'+button('reset',t('Μηδενισμός στατιστικών','Reset statistics'))+'<p id="g-top"></p></details>'
  monitor(profile)
  if(profile)import('./score.mjs').then(({field})=>{
   if(entry()===profile&&profile.group!=='grand'&&field[profile.id])by('gaia-info').textContent=t('Ηχογράφηση πεδίου','Field recording')+' · GAIA'
  }).catch(()=>{})
  for(const [id,title] of [['g-star',t('Αγαπημένο','Favorite')],['g-search',t('Αναζήτηση','Search')],['g-kind',t('Συλλογή','Collection')],['g-list',t('Κανάλια','Channels')]])by(id).setAttribute('aria-label',title)
  by('g-search').placeholder=t('Αναζήτηση καναλιού','Search channels')
  if(profile){
   const controls=document.createElement('details');controls.innerHTML='<summary>'+t('Μίξη','Mix')+' · GAIA</summary>'
   for(const kind of ['music',...sources]){
    const label=document.createElement('label');label.textContent=labels[kind]
    const slider=document.createElement('input');slider.type='range';slider.min=0;slider.max=1;slider.step=.01;slider.value=levels[kind]
    slider.oninput=()=>{levels[kind]=+slider.value;if(audio.hRun){audio.hRun.adjust();return}if(kind==='music')music();else if(buses[kind])buses[kind].gain.setTargetAtTime(+slider.value,audio.context.currentTime,.05)}
    label.append(slider);controls.append(label)
   }
   box.append(controls)
  }
  names.clear()
  if(!embed||embed==='full'){
   for(const base of baseIds){
    const text=channel.querySelector('option[value="'+base+'"]').textContent.replace(' (Classic v2)','')
    names.set('classic:'+base,text+' · Classic')
    names.set('atlas:'+base,text+' · Atlas')
   }
   for(const o of [...Object.entries(atlasChannels),...Object.entries(catalog)])names.set('atlas:'+o[0],o[1][lang()])
  }
  if(engine.value!=='harmonia')for(const code of [...fav,...recent])if(code.startsWith('harmonia:')&&names.has(code.replace('harmonia:','atlas:')))names.set(code,names.get(code.replace('harmonia:','atlas:'))+' · v4')
  const restrict=embed&&embed!=='full'&&category&&Object.hasOwn(groups,category)
  for(const opt of channel.options){
   if(restrict&&(catalog[opt.value]?.category||catalog[opt.value]?.group)!==category){opt.disabled=true;opt.hidden=true;continue}
   if(!opt.disabled&&!opt.closest('optgroup')?.disabled)names.set(engine.value+':'+opt.value,opt.textContent)
  }
  if(restrict)engine.closest('label').hidden=true
  by('g-star').onclick=()=>{const id=current();fav=fav.includes(id)?fav.filter(x=>x!==id):[id,...fav];save('stars',fav);render()}
  by('g-back').onclick=()=>choose(recent.find(k=>k!==current()&&names.has(k)))
  by('g-random').onclick=()=>{const a=[...names.keys()].filter(k=>k!==current());choose(a[Math.floor(Math.random()*a.length)])}
  by('g-search').oninput=by('g-kind').onchange=render
  by('g-list').onchange=e=>choose(e.target.value)
  by('g-reset').onclick=()=>{stats={days:[],seconds:{}};save('time',stats);render()}
  render()
 }
 refresh()
 let stamp=performance.now()
 setInterval(()=>{
  const now=performance.now(),dt=Math.min(6,(now-stamp)/1000);stamp=now
  if(!listening()||embed&&embed!=='full')return
  const id=current(),date=new Date().toLocaleDateString('sv-SE')
  if(recent[0]!==id){recent=[id,...recent.filter(k=>k!==id)].slice(0,15);save('recent',recent)}
  if(!stats.days.includes(date))stats.days.push(date)
  stats.seconds[id]=(stats.seconds[id]||0)+dt;save('time',stats)
  if(by('g-more').open&&document.activeElement!==by('g-list'))render()
 },5000)
 function listening(){return audio.playing&&audio.layer&&audio.rows.length&&audio.context?.state==='running'&&!audio.muted&&audio.volume>0}
 if(embed&&embed!=='full')box.hidden=true
 const tab=crypto.getRandomValues(new Uint32Array(4)).join('-')
 let visitor=read('id',null)
 if(!visitor||visitor.until<Date.now())visitor={id:tab,until:Date.now()+10800000}
 if(!embed&&self===top)save('id',visitor)
 async function pulse(){
  const now=by('g-now'),top=by('g-top')
  if(!navigator.onLine||by('network-mode').value==='offline'||(document.hidden&&!listening())){now.textContent=top.textContent='';return}
  try{
   const r=await fetch(new URL('presence.php',root),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:visitor.id,tab,channel:listening()?current():'',player:mode()==='player'&&!document.hidden&&['demo','entry','won'].includes(by('a1-field')?.dataset.phase)})})
   if(!r.ok)throw Error()
   const data=await r.json()
   now.textContent='● '+data.online+' online · '+data.listeners+t(' ακροατές',' listening')+' · '+data.players+t(' παίκτες',' players')+' · '+(data.channels[current().replace(/^harmonia:/,"atlas:")]||0)+t(' εδώ',' here')
   top.textContent='Top · '+Object.entries(data.channels).slice(0,8).map(([k,n])=>(names.get(k)||k)+' × '+n).join(' · ')
  }catch{now.textContent=top.textContent=''}
 }
 if(!embed&&self===top){
  let last=0,previous=''
  const report=()=>{
   const snapshot=[current(),!!listening(),mode(),by('a1-field')?.dataset.phase,by('network-mode').value].join('/')
   const age=Date.now()-last
   if(age>59000||age>9000&&snapshot!==previous){last=Date.now();previous=snapshot;pulse()}
  }
  report();setInterval(report,3000)
 }
 if(['mini','radio','geometry','earth','seismic','voices','animals','birds','nature','player'].includes(embed)){
  document.body.dataset.widget=embed;document.body.dataset.skin=params.get('skin')==='light'?'light':'dark'
  document.querySelector('.controls').after(credits);credits.append(' · ',license,' · ',fieldLicense)
  if(embed==='geometry')setVoyageMode('world')
 }
 return {refresh}
}
