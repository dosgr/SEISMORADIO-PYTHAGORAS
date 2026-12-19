import {displaySong} from '../src/gaia/now.mjs'
import {catalog} from '../src/gaia/catalog.mjs'
import {atlasChannels,baseIds} from '../src/orchestra/atlas-catalog.mjs'
import {attach} from '../src/gaia/mixer.mjs'
const params=new URLSearchParams(location.search),lang=params.get('lang')==='el'?'el':'en',t=(el,en)=>lang==='el'?el:en
const by=id=>document.getElementById(id),list=by('channels'),button=by('play'),state=by('state'),type=params.get('widget'),group=type==='songs'?'songs':params.get('group')
const seismic=type==='seismic'
document.documentElement.lang=lang
if(params.get('skin')==='light')document.body.classList.add('light')
if(lang==='el')by('free').textContent='Αποκτήστε αυτό το widget — ΔΩΡΕΑΝ!'
by('free').search='?lang='+lang
list.setAttribute('aria-label',t('Κανάλι','Channel'));by('volume').setAttribute('aria-label',t('Ένταση','Volume'))
const harmonia=params.get('engine')==='harmonia'
const classic=params.get('engine')==='classic'
const choices=classic?baseIds:[...baseIds,...Object.keys(atlasChannels),...Object.keys(catalog)]
for(const id of choices){
 if(group&&group!=='all'&&catalog[id]?.group!==group&&!(group==='fauna'&&['birds','animals'].includes(catalog[id]?.group)))continue
 list.add(new Option((catalog[id]||atlasChannels[id])?.[lang]??id,id))
}
if(!list.length)list.add(new Option('Ambient','ambient'))
if([...list.options].some(o=>o.value===params.get('channel')))list.value=params.get('channel')
list.hidden=seismic||type==='mini'||params.get('lock')==='1'
let audio,worker,ready=false,loading=false
const show=()=>displaySong(audio,catalog[list.value],lang,by('song-state'))
let timer
function title(){
 clearInterval(timer);show()
 if(catalog[list.value]?.group==='songs')timer=setInterval(show,400)
 by('title').textContent=seismic?'Seismic':list.selectedOptions[0].text
 by('open').href='https://pythagoras.dos.gr/'+(lang==='en'?'en/':'')+'?channel='+encodeURIComponent(list.value)+'&engine='+(classic?'classic':harmonia?'harmonia':'atlas')
}
function render(){
 const active=audio?.playing
 button.textContent=active?'Ⅱ':'▶';button.setAttribute('aria-label',active?t('Παύση','Pause'):t('Αναπαραγωγή','Play'))
 state.textContent=active?(ready&&audio.layer&&audio.context?.state==='running'?t('Ακρόαση','Playing'):'…'):''
}
function begin(){
 worker=new Worker(new URL('../src/data-worker.js',import.meta.url),{type:'module'})
 worker.onmessage=({data})=>{
  if(data.name!=='records')return
  ready=!!data.records.length
  if(seismic){
   by('stations').replaceChildren()
   for(const r of data.records.slice(0,8)){
    const p=document.createElement('p');p.textContent=r.id+' · '+r.availability+' · '+new Date(r.windowStart).toLocaleString(lang);by('stations').append(p)
   }
  }else{audio.setRows(data.records);render()}
 }
 worker.postMessage({name:'begin',mode:'priority',archiveOnly:!navigator.onLine,online:navigator.onLine,seed:crypto.getRandomValues(new Uint32Array(1))[0]})
}
async function start(){
 if(seismic||loading)return
 try{
  if(!audio){
   // The engine is lazy. Repeated taps during import must not create two workers.
   loading=true
   const {EarthAudio}=await import('../src/harmonia/bridge.mjs').finally(()=>{loading=false})
   audio=new EarthAudio(render);audio.engine=classic?'classic':harmonia?'harmonia':'atlas';audio.bufferSeconds=120;audio.hId=()=>list.value;audio.hOptions={continuous:true}
   audio.setVolume(+by('volume').value,false)
   attach(audio,()=>catalog[list.value],()=>state.textContent=t('Σφάλμα πηγής','Source error'));begin()
  }
  // Read the existing installation preference only on user-initiated playback.
  audio.aiEnabled=false
  try{audio.aiEnabled=localStorage.getItem('genesis.ai501:'+new URL('../',import.meta.url).pathname)==='1'}catch{}
  await audio.start(catalog[list.value]?.base??list.value,true);render()
 }catch{audio?.pause();state.textContent=t('Δοκίμασε ξανά','Try again')}
}
button.onclick=()=>audio?.playing?audio.pause():start()
by('volume').oninput=e=>audio?.setVolume(+e.target.value,false)
list.onchange=()=>{title();if(audio?.playing)start()}
title();render()
if(seismic){button.parentElement.hidden=true;begin()}
