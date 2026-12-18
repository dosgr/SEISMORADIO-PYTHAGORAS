// SPDX-License-Identifier: AGPL-3.0-only
import {catalog} from '../gaia/catalog.mjs'
import {themes,sheet} from './poesis.mjs'
import {history,clearHistory} from './recent.mjs'
import {plan,ids} from './score.mjs'
import {autoQuality} from './live.mjs'
import {render,wav} from './sound.mjs'
import {midi,xml,packageScore} from './files.mjs'
const levels=['LIGHT','BALANCED','HIGH','ULTRA']
const clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')
function download(name,data){
 const a=document.createElement('a');a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data]));a.download='Harmonia-'+name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
export function mount(a,box,by,lang){
 const t=(el,en)=>lang==='el'?el:en
 const key='my.gaia.4:'+new URL('../../',import.meta.url).pathname
 let library=[],exporter
 a.cancelExport=()=>exporter?.abort()
 a.hTranslate=next=>{
  if(next===lang)return
  clearInterval(timer);box.replaceChildren();mount(a,box,by,next)
 }
 try{library=JSON.parse(localStorage.getItem(key)||'[]')}catch{}
 // Scope the preference to this installation, shared by EL and EN.
 const durationKey='harmonia.duration.4:'+new URL('../../',import.meta.url).pathname
 let preferred=0
 try{
  const value=localStorage.getItem(durationKey)
  if(['0','180','300','600','900'].includes(value))preferred=Number(value)
 }catch{}
 const o=a.hOptions??={seconds:preferred||300,q:-1,continuous:preferred===0}
 const element=(parent,tag,text='')=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el}
 element(box,'summary','GAIA HARMONIA ∞ · GENESIS')
 const body=element(box,'div');body.style.cssText='padding:12px;display:grid;gap:10px;overflow-wrap:anywhere;min-width:0'
 const state=element(body,'strong'),info=element(body,'small')
 const bar=element(body,'input');bar.type='range';bar.min=0;bar.max=1000;bar.value=0;bar.style.width='100%';bar.ariaLabel=t('Θέση','Position')
 const row=element(body,'div');row.className='selects'
 function select(parent,label,values){
  const sel=element(element(parent,'label',label),'select')
  for(const [v,x] of values)sel.add(new Option(x,v))
  return sel
 }
 const duration=select(row,t('Διάρκεια','Duration'),[[180,'3 min'],[300,'5 min'],[600,'10 min'],[900,'15 min'],[0,'∞ · 5 min']])
 const quality=select(row,t('Ποιότητα','Quality'),[[-1,'Auto · '+levels[autoQuality()]],...levels.map((x,i)=>[i,x])])
 duration.value=o.continuous?0:o.seconds;quality.value=o.q
 const more=element(body,'details')
 element(more,'summary','MY GAIA ∞ · '+t('Συνθέσεις και εξαγωγή','Compositions and export'))
 const desc=element(more,'p'),actions=element(more,'div')
 actions.style.cssText='display:flex;flex-wrap:wrap;gap:6px'
 const notice=element(body,'small');notice.role='status'
 const action=(parent,text,fn)=>{
  const button=element(parent,'button',text);button.type='button';button.style.minHeight='44px'
  button.onclick=async()=>{try{notice.textContent='';await fn()}catch(err){notice.textContent=String(err)}}
  return button
 }
 function current(){
  if(!a.hScore||a.hScore.meta.id!==a.hId())throw Error(t('Πάτησε Play','Press Play'))
  return {...a.hScore,meta:{...a.hScore.meta,aiEnabled:!!a.aiEnabled,singer:by("gVoice").value}}
 }
 function change(){
  o.seconds=+duration.value||300;o.continuous=duration.value==='0';o.q=+quality.value
  a.hResume=null
  if(a.playing){a.pause();a.hResume=null;a.start().catch(e=>{a.pause();notice.textContent=String(e)})}
 }
 // A saved recipe or a seek can temporarily change the active length.
 // Only an explicit duration selection writes the visitor's preference.
 duration.onchange=()=>{
  try{localStorage.setItem(durationKey,duration.value)}catch{}
  change()
 }
 quality.onchange=change
 a.hRestore=m=>{
  const complete=document.getElementById('gComplete');if(complete)complete.checked=!!m.custom?.complete
  theme.value=m.theme??-1;o.theme=+theme.value
  o.personal=m.custom;input.value=m.custom?.original||m.custom?.lines.join('\n')||''
  duration.value=m.seconds;quality.value=m.q
  Object.assign(o,{seconds:m.seconds,q:m.q,continuous:false})
  a.program=m.program;by('orchestra-program').value=m.program
  if(m.singer!==undefined&&[...by('gVoice').options].some(o=>o.value===m.singer)){
   by('gVoice').value=m.singer
   try{localStorage.setItem('genesis.singer',m.singer)}catch{}
  }
  if(typeof m.aiEnabled==='boolean'&&a.aiEnabled&&m.aiEnabled===false)a.setAI(false)
  a.enableAI=!!m.language;a.nativeSolo=m.language==='el'
 }
 async function replay(meta,index=0){
  const keep=o.continuous&&meta.seconds===300
  a.pause();a.hRestore(meta)
  if(keep){o.continuous=true;duration.value='0'}
  by('channel').value=meta.id;by('channel').dispatchEvent(new Event('change'))
  a.hResume={meta,index};by('play').click()
 }
 let dragging=false
 bar.oninput=()=>dragging=true
 bar.onchange=()=>{
  dragging=false
  const s=current()
  replay(s.meta,Math.max(0,s.frames.findLastIndex(f=>f.offset<=s.length*bar.value/1000)))
 }
 action(actions,'↺ '+t('Αρχή','Restart'),()=>replay(current().meta))
 action(actions,'★ '+t('Αποθήκευση','Save'),()=>{const s=current();commit([{name:s.title,meta:s.meta},...library])})
 action(actions,'JSON + '+t('Γεωμετρία','Geometry'),()=>download('score.json',packageScore(current())))
 action(actions,'MIDI',()=>download('score.mid',midi(current())))
 action(actions,'MusicXML · '+t('Μελωδία','Lead'),()=>download('lead.musicxml',xml(current())))
 const lyrics=action(actions,t('Στίχοι','Lyrics'),()=>download('lyrics.txt',current().meta.custom?.original??current().frames.filter(f=>f.lyric).map(f=>clock(f.offset)+' '+f.lyric).join('\n')))
 function compress(buffer,signal,format){
  return new Promise((ok,no)=>{
   const w=new Worker(new URL(format==='MP3'?'./mp3.mjs':'./lossless.mjs',import.meta.url),{type:'module'})
   signal.addEventListener('abort',()=>{w.terminate();no(Error('Cancelled'))},{once:true})
   w.onmessage=e=>{ok(e.data);w.terminate()}
   w.onerror=e=>{no(Error(e.message));w.terminate()}
   const left=buffer.getChannelData(0).slice(),right=buffer.getChannelData(1).slice()
   w.postMessage({left,right,rate:buffer.sampleRate,format},[left.buffer,right.buffer])
  })
 }
 const wavButton=action(actions,'WAV',()=>encode('WAV'))
 const mp3Button=action(actions,'MP3',()=>encode('MP3'))
 const flacButton=action(actions,'FLAC',()=>encode('FLAC'))
 const oggButton=action(actions,'Ogg FLAC',()=>encode('OGG'))
 async function encode(format){
  const s=current()
  if(!confirm(t('Η απόδοση ήχου μπορεί να χρειαστεί πολλή μνήμη. Συνέχεια;','Audio rendering may need substantial memory. Continue?')))return
  const job=exporter=new AbortController()
  oggButton.disabled=flacButton.disabled=mp3Button.disabled=wavButton.disabled=true;cancel.hidden=false;notice.textContent=format+' …'
  try{
   const r=await render(s.meta,job.signal,x=>notice.textContent=format+' · '+(x.seconds?clock(x.seconds):x.done+'/'+x.n))
   notice.textContent=format+' …'
   const result=format==='WAV'?wav(r.buffer):await compress(r.buffer,job.signal,format)
   download(s.meta.id+'.'+format.toLowerCase(),result);notice.textContent=format+' ✓'
  }finally{oggButton.disabled=flacButton.disabled=mp3Button.disabled=wavButton.disabled=false;cancel.hidden=true;exporter=null}
 }
 const cancel=action(actions,t('Ακύρωση','Cancel'),()=>exporter?.abort());cancel.hidden=true
 if(navigator.share&&navigator.canShare)action(actions,t('Κοινοποίηση','Share'),async()=>{
  const s=current(),files=[new File([packageScore(s)],'harmonia.json',{type:'application/json'})]
  if(!navigator.canShare({files}))throw Error(t('Χρησιμοποίησε την εξαγωγή JSON','Use JSON export'))
  await navigator.share({title:s.title,files})
 })
 const list=select(more,t('Τοπική βιβλιοθήκη','Local library'),[])
 function refresh(){
  list.replaceChildren();library.forEach(({name},i)=>list.add(new Option(name,i)))
 }
 function commit(items){localStorage.setItem(key,JSON.stringify(items));library=items;refresh()}
 refresh()
 const tools=element(more,'div');tools.style.cssText=actions.style.cssText
 const selected=()=>{if(!list.value)throw Error(t('Κενή βιβλιοθήκη','Empty library'));return library[+list.value]}
 action(tools,'▶',()=>replay(selected().meta))
 action(tools,t('Μετονομασία','Rename'),()=>{const x=selected(),name=prompt(t('Τίτλος','Title'),x.name);if(name)commit(library.map(y=>x===y?{...x,name}:y))})
 action(tools,t('Διαγραφή','Delete'),()=>{const x=selected();if(confirm(x.name+'?'))commit(library.filter(y=>y!==x))})
 action(tools,'Backup',()=>download('library.json',JSON.stringify(library)))
 const file=element(more,'input');file.type='file';file.accept='.json';file.hidden=true
 action(tools,t('Επαναφορά','Restore'),()=>file.click())
 file.onchange=async()=>{
  try{
   const f=file.files[0];if(!f||f.size>5000000)throw Error('5 MB')
   let data=JSON.parse(await f.text())
   if(data.format==='Harmonia/4')data=[{name:data.title,meta:data.meta}]
   if(!Array.isArray(data)||data.length>500)throw Error('Invalid library')
   for(const {meta:m,name} of data){
    if(typeof name!=='string'||!ids.includes(m.id)||![0,1,2,3].includes(m.q)||![180,300,600,900].includes(m.seconds)||!Number.isInteger(m.seed)||!['','el','en'].includes(m.language)||!Array.isArray(m.rows)||!m.rows.length||m.rows.length>64||!m.rows.every(r=>typeof r.id==='string'&&/^[a-f0-9]{64}$/.test(r.sha256)&&['energy','brightness','pulse','direction'].every(k=>Number.isFinite(r.normal[k])&&r.normal[k]>=0&&r.normal[k]<=1)))throw Error('Invalid score')
   }
   for(const {meta:m} of data)if(m.edition===4){
    if(m.custom){
     const {personal}=await import('./personal.mjs')
     m.custom=await personal(m.custom.original||m.custom.lines.join('\n'),catalog[m.id]?.language||m.language,m.custom.complete)
    }
    plan(m)
   }
   commit([...data,...library])
  }catch(e){notice.textContent=String(e)}finally{file.value=''}
 }
 element(more,'p',t('Η διαγραφή δεδομένων του browser αφαιρεί τις τοπικές παρτιτούρες. Κράτησε Backup. Οι φωνές είναι πειραματικές.','Clearing browser data removes local scores. Keep a backup. Voices are experimental.'))
 const link=element(more,'a',t('Οδηγίες και περιορισμοί','Guide and limitations'));link.href=new URL('../../docs/HARMONIA-'+lang+'.html',import.meta.url);link.target='_blank'
 const capacity=element(more,'p')
 navigator.storage?.estimate?.().then(x=>{capacity.textContent=t('Εκτίμηση διαθέσιμου χώρου ','Estimated free space ')+Math.round((x.quota-x.usage)/1048576)+' MiB'}).catch(()=>{})
 const voiceButton=action(more,t('Offline φωνές EL + EN','Offline voices EL + EN'),async()=>{
  if(!a.aiEnabled)throw Error(t('Ενεργοποίησε τις AI Φωνές','Enable AI Voices'))
  if(!navigator.serviceWorker?.controller)throw Error(t('Ανανέωσε τη σελίδα','Reload the page'))
  const downloadJob=a.voiceDownload=new AbortController()
  const root=new URL('../../',import.meta.url)
  const manifest=await (await fetch(new URL('harmonia-voices.json',root))).json()
  const cache=await caches.open('harmonia-voices-4:'+root.href)
  let done=0
  for(const f of manifest){
   downloadJob.signal.throwIfAborted()
   const url=new URL(f.path,root)
   if(!url.href.startsWith(new URL('src/gaia/neural/',root).href))throw Error('Path')
   if(!await cache.match(url)){
    const r=await fetch(url,{signal:downloadJob.signal}),bytes=await r.clone().arrayBuffer()
    const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')
    if(hash!==f.sha256)throw Error('SHA-256')
    await cache.put(url,r)
   }
   notice.textContent=++done+'/'+manifest.length
  }
  voiceButton.textContent='EL + EN ✓'
 })
 voiceButton.textContent+=' · ~165 MB'
 if('caches' in window)caches.has('harmonia-voices-4:'+new URL('../../',import.meta.url).href).then(async hit=>{
  if(hit){
   const cache=await caches.open('harmonia-voices-4:'+new URL('../../',import.meta.url).href)
   const manifest=await (await fetch(new URL('../../harmonia-voices.json',import.meta.url))).json()
   if((await cache.keys()).length===manifest.length)voiceButton.textContent='EL + EN ✓'
  }
 }).catch(()=>{})
 action(more,t('Αφαίρεση offline φωνών','Remove offline voices'),async()=>{await caches.delete('iris-1:'+new URL('../genesis/voices/1/',import.meta.url).href);await caches.delete('genesis-chiaki-1.8:'+new URL('../genesis/voices/chiaki-1.8/',import.meta.url).href);await caches.delete('harmonia-voices-4:'+new URL('../../',import.meta.url).href);notice.textContent='✓';voiceButton.textContent='Offline EL + EN · ~165 MB'})
 const singer=()=>catalog[a.hId()]?.language||(a.hId()==='gaia-grand'&&a.enableAI?(a.nativeSolo?'el':'en'):'')
 const poetry=element(body,'details')
 poetry.style.order="0";more.style.order="1";notice.style.order="2"
 element(poetry,'summary','GAIA POESIS ∞ · '+t('Εμφάνιση στίχων','Show Lyrics'))
 poetry.style.overflowWrap='anywhere'
 const theme=select(poetry,t('Θέμα ','Theme '),[[-1,t('Αυτόματα','Automatic')],...themes.flatMap(([label,...opts],j)=>opts.map((x,k)=>[10*j+k,label[lang==='el'?0:1]+' · '+x[lang==='el'?0:1]]))])
 theme.style.maxWidth='100%';theme.value=o.theme??-1
 theme.onchange=()=>{o.theme=+theme.value;change()}
 const label=element(poetry,'label')
 label.style.display='block'
 label.hidden=false
 const ready=element(label,'input');ready.type='checkbox';ready.checked=!!o.waitVoice
 ready.onchange=()=>{o.waitVoice=ready.checked}
 label.append(t(' Είσοδος φωνής όταν ετοιμαστούν όλες οι φράσεις',' Enter after all vocal phrases are ready'))
 const editor=element(poetry,'details')
 element(editor,'summary',t('Δικό μου ρεφρέν','My own chorus'))
 element(editor,'p',t('Μία ή περισσότερες γραμμές ρεφρέν. Οι μεγάλες γραμμές χωρίζονται σε φράσεις.','One or more chorus lines. Long lines split into phrases.'))
 const input=element(editor,'textarea');input.rows=4;input.maxLength=16384;input.style.width='95%';input.ariaLabel=t('Ρεφρέν','Chorus');input.value=o.personal?.original||o.personal?.lines.join('\n')||''
 action(editor,t('Εφαρμογή','Apply'),async()=>{
  const {personal}=await import('./personal.mjs')
  o.personal=await personal(input.value,singer(),document.getElementById('gComplete')?.checked);change()
 })
 action(editor,t('Αυτόματο ρεφρέν','Automatic chorus'),()=>{input.value='';o.personal=null;change()})
 const heading=element(poetry,'h3'),buttons=element(poetry,'div')
 buttons.style.cssText=actions.style.cssText
 action(buttons,t('Αντιγραφή','Copy'),async()=>{await navigator.clipboard.writeText(sheet(current()));notice.textContent='✓'})
 for(const ext of ['TXT','LRC'])action(buttons,ext,()=>download(current().meta.id+'.'+ext.toLowerCase(),sheet(current(),ext==='LRC')))
 const clear=action(buttons,t('Εκκαθάριση μνήμης','Clear history'),()=>{clearHistory();log.textContent="";a.hHistoryError=false;notice.textContent='✓'})
 const log=element(poetry,'small'),panel=element(poetry,'div')
 panel.style.cssText='max-height:17em;overflow:auto;line-height:1.75;padding:6px;text-align:center'
 let shown,highlight,rows=new Map()
 function follow(s,f){
  if(!poetry.open)return
  if(shown!==s){
   panel.replaceChildren();log.textContent="";rows.clear();shown=s;highlight=null
   heading.textContent=s?.title||''
   for(const x of s?.frames||[])if(x.lyric){
    const row=element(panel,'div',x.lyric);rows.set(x,row)
    if(s.frames[x.index-1]?.section!==x.section)row.style.marginTop='1em'
   }
  }
  if(!log.textContent)log.textContent=(a.hHistoryError?'⚠ ':'')+history().length+' / 1,000'
  const next=rows.get(f)
  if(next===highlight)return
  if(highlight){highlight.style.fontWeight='';highlight.style.background='';highlight.removeAttribute('aria-current')}
  highlight=next
  if(next){
   next.setAttribute('aria-current','true');next.style.fontWeight='bold';next.style.background='rgba(65,191,186,.23)'
   panel.scrollTop+=next.getBoundingClientRect().top-panel.getBoundingClientRect().top-panel.clientHeight*.38
  }
 }
 const section={intro:'Εισαγωγή',verse:'Θέμα',bridge:'Γέφυρα',refrain:'Κορύφωση',interlude:'Διάλειμμα',solo:'Σόλο',finale:'Φινάλε'}
 function update(){
  if(box.hidden)return
  const s=a.hScore?.meta.id===a.hId()?a.hScore:null
  bar.disabled=!s;lyrics.hidden=!s?.vocal
  poetry.hidden=!singer()
  if(a.playing&&a.hPreparing?.meta.id===a.hId()){
   const pending=a.hPreparing
   state.textContent=pending.title+' · AI '+(pending.progress?.done||0)+' / '+pending.vocal.lines.length
   info.textContent=t('Προετοιμασία τραγουδιού…','Preparing vocals…')
   bar.disabled=true;return
  }
  if(!s)follow(null,null)
  if(!s){state.textContent=a.hError||t('Πάτησε Play','Press Play');info.textContent=desc.textContent='';bar.value=0;return}
  const elapsed=Math.min(s.length,Math.max(0,(a.context?.currentTime||0)-a.hBegin))
  const f=s.frames.findLast(x=>x.offset<=elapsed)||s.frames[0]
  if(a.playing||s!==shown||!log.textContent)follow(s,f)
  const progress=a.aiEnabled&&s.vocal&&a.gaiaProgress
  state.textContent=s.title+' · '+levels[s.meta.q]+(progress?.error?t(' · Χωρίς φωνή',' · No voice'):progress?.n?' · AI '+progress.done+'/'+progress.n:'')
  if(a.playing||!info.textContent){
   info.textContent=clock(elapsed)+' / '+clock(s.length)+' · '+t(section[f.section],f.section)+' · '+f.plan[elapsed-f.offset>=f.plan[0].duration?1:0].bpm.toFixed(1)+' BPM · '+s.groups.join('+')+' · '+(f.lyric&&!s.clips?.[f.line]?t('Οργανική συνοδεία','Instrumental'):(f.lyric||''))
   if(!dragging)bar.value=elapsed/s.length*1000
  }
  const src=s.meta.rows.map(r=>r.id+' '+(r.historic?'historical':r.availability)+' '+new Date(r.windowStart).toISOString()).join(' · ')
  desc.textContent='MIDI '+s.tonic+' · '+s.parts.join(', ')+' · Seed '+s.meta.seed+' · '+src
  if(a.hError)notice.textContent=a.hError
 }
 const timer=setInterval(update,500);update()
}
