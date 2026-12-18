// SPDX-License-Identifier: AGPL-3.0-only
import {phraseVoice,voiceTempo} from './articulation.mjs'
import {lease} from '../genesis/pool.mjs'
import {get,cast,isIris,speed} from './select.mjs'
export function mountGenesis(audio,lang){
 const t=(a,b)=>lang==='el'?a:b
 const el=document.createElement('details')
 audio.genesisTranslate=next=>{
  if(next===lang)return
  const keep=el.open,complete=$('Complete').checked
  audio.cancelPreview?.();ctx?.close();el.remove();strip.remove();clearInterval(meterTimer)
  mountGenesis(audio,next)
  document.querySelector('#genesis').open=keep;document.querySelector('#gComplete').checked=complete
 }
 el.className='settings';el.id='genesis'
 el.innerHTML=`<summary>∞ GENESIS · ${t('Φωνή και ρυθμός','Voice and tempo')}</summary>
 <div style="display:flex;flex-wrap:wrap;gap:.65rem;align-items:center;padding:10px 0">
 <select id="gVoice" aria-label="Singer" style="max-width:100%"></select>
 <button type="button" id="gPreview">▷ ${t('Δείγμα','Preview')}</button>
 <label style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">${t('Ταχύτητα φωνής AI','AI Voice Tempo')} <input id="gVoiceTempo" type="range" min="-4" max="4" step=".5" value="0" style="width:118px"><output id="gVoiceValue" for="gVoiceTempo"></output></label>
 <label>Tempo <input id="gTempo" type="range" min="-4" max="8" step=".5" value="4"><output id="gValue"></output></label>
 <label><input id="gBoost" type="checkbox"> ${t('Ενίσχυση 100%','Boost 100%')}</label>
 <label><input id="gComplete" type="checkbox"> ${t('Συμπλήρωση ρεφρέν','Complete chorus')}</label>
 <small id="gStatus" role="status"></small></div>
 <details><summary>${t('Βοήθεια','Help')}</summary><p>${t('Επίλεξε AI Song. Η Iris είναι πειραματική τραγουδιστική χροιά με συνθετικά σύμφωνα. Οι αγγλικές φωνές Kokoro προσεγγίζουν τα ελληνικά. Ενεργοποίησε τις AI Φωνές για ακρόαση. Χωρίς συμπλήρωση παραμένουν μόνο οι δικές σου γραμμές στο ρεφρέν.','Choose an AI Song. Iris uses experimental sung timbre and synthetic consonants. English Kokoro voices approximate Greek. Enable AI Voices to listen. With completion off, the chorus keeps your lines.')}</p></details>`
 document.querySelector('#settings').before(el)
 const $=s=>el.querySelector('#g'+s),sel=$('Voice'),tempo=$('Tempo'),status=$('Status')
 const save=(k,v)=>{try{localStorage.setItem('genesis.'+k,v)}catch{status.textContent='Storage unavailable'}}
 for(const [id,title] of Object.entries({'':t('Αυτόματα · v4','Auto · v4'),hf1:'Iris F1 + v4 · β',hm2:'Iris M2 + v4 · β',chiaki:'CHiAKi · DiffSinger 1.8 (β)',af_heart:'Kokoro · Heart',bf_emma:'Kokoro · Emma',am_michael:'Kokoro · Michael',bm_george:'Kokoro · George',f1:'Iris F1 · β',f2:'Iris F2 · β',m1:'Iris M1 · β',m2:'Iris M2 · β',duet:'Iris · Duo',choir:'Iris · Choir'}))sel.add(new Option(title,id))
 sel.value=get('singer');tempo.value=get('tempo','4');tempo.oninput=()=>document.getElementById('gValue').value=tempo.value;tempo.oninput()
 const vt=$('VoiceTempo'),out=$('VoiceValue')
 vt.value=voiceTempo()
 const display=()=>out.value=(+vt.value>0?'+':'')+vt.value
 display()
 vt.oninput=vt.onchange=()=>{display();save('voiceTempo',vt.value)}
 sel.onchange=()=>{save('singer',sel.value);audio.setAI(audio.aiEnabled)}
 const showTempo=tempo.oninput;tempo.oninput=tempo.onchange=()=>{showTempo();if(get("tempo","4")===tempo.value)return;save('tempo',tempo.value);audio.queue=[];audio.retimeBars(speed());cancelAnimationFrame(audio.tempoFrame);audio.tempoFrame=requestAnimationFrame(()=>audio.tick())}
 const strip=document.createElement('div')
 strip.style.cssText='display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0'
 strip.innerHTML='<button type="button" id="gRandom">↻ RANDOM</button><small role="status"></small>'
 const label=tempo.parentNode
 label.style.cssText='display:flex;align-items:center;flex:1;gap:8px;min-width:190px'
 tempo.style.cssText='min-width:90px;max-width:330px;flex:1'
 strip.prepend(label)
 document.querySelector('#play').closest('.transport').after(strip)
 const info=strip.querySelector('small'),random=strip.querySelector('button')
 const bpm=document.createElement('small');bpm.id='gBpm';bpm.style.fontVariantNumeric='tabular-nums'
 strip.insertBefore(bpm,random)
 const meterTimer=setInterval(()=>{
  if(document.hidden)return
  const now=audio.context?.currentTime
  const f=audio.playing&&audio.produced.findLast(x=>x.generation===audio.generation&&x.start<=now&&x.end>now)
  let t=f?now-f.start:0
  let value=''
  for(const bar of f?.phrase?.plan||[]){
   if(t<bar.duration&&bar.bpm){value=bar.bpm.toFixed(1)+' BPM';break}
   t-=bar.duration
  }
  if(bpm.textContent!==value)bpm.textContent=value
 },180)
 const help=document.createElement('button');help.type='button';help.textContent=t('Βοήθεια','Help');strip.append(help)
 help.onclick=()=>{el.open=true;el.querySelector('details').open=true;el.scrollIntoView({block:'nearest'})}
 const auditions=document.createElement('select')
 auditions.id='gAudition';auditions.setAttribute('aria-label',t('Δοκιμή άλλης φωνής','Audition another singer'))
 auditions.style.maxWidth='100%'
 auditions.add(new Option(t('Δείγμα επιλεγμένης','Preview selection'),'*'))
 for(const o of sel.options)auditions.add(new Option(o.text,o.value))
 $('Preview').before(auditions)
 const credit=document.createElement('small');el.append(credit)
 function show(){credit.hidden=sel.value!=='chiaki'&&auditions.value!=='chiaki'}
 credit.innerHTML='Vocal: CHiAKi (DiffSinger) 1.8 · Suzukaze Chiaki · 250 MiB · EL β · <a target="_blank" rel="noopener" href="'+new URL('voices/chiaki-1.8/terms.txt',import.meta.url)+'">'+t('Όροι','Terms')+'</a>'
 sel.addEventListener('change',()=>{auditions.value='*';show()});auditions.onchange=show;show()
 random.onclick=async()=>{
  random.disabled=true;info.textContent=t('Νέα παρτιτούρα…','Composing…')
  try{
   const playing=audio.playing
   if(playing)audio.pause(.32)
   let seed=crypto.getRandomValues(new Uint32Array(1))[0]
   for(const r of audio.rows)seed=Math.imul(seed^parseInt(r.sha256.slice(0,8),16),16777619)>>>0
   if(seed===audio.initialSeed)seed=(seed+1)>>>0
   audio.onScoreSeed?.(seed);audio.resetOdyssey(seed);audio.hResume=null;audio.hScore=null
   if(playing)await audio.start()
   info.textContent='♪ '+seed.toString(36).toUpperCase()
  }catch(e){info.textContent=String(e)}finally{random.disabled=false}
 }
 el.querySelector('details p').append(' '+t('RANDOM δημιουργεί νέα παρτιτούρα στο ίδιο κανάλι. Στο +8 η ταχύτητα διπλασιάζεται. Η ταχύτητα αλλάζει από την επόμενη διαθέσιμη φράση. Η CHiAKi χρειάζεται ισχυρή συσκευή και προσεγγίζει τα ελληνικά με ισπανικά και αγγλικά φωνήματα.','RANDOM creates a new score on this channel. +8 doubles the score tempo. Tempo takes effect at the next available phrase. CHiAKi needs a powerful device and approximates Greek with Spanish and English phonemes.'))
 const boost=$('Boost');boost.checked=get('boost','1')==='1'
 boost.onchange=()=>{save('boost',+boost.checked);audio.master?.port.postMessage(boost.checked)}
 let ctx,playing=[],serial=0,pending
 audio.cancelPreview=()=>{
  serial++;pending?.();pending=null;playing.forEach(s=>{try{s.stop()}catch{}});playing=[]
  audio.previewing=false;$('Preview').disabled=!audio.aiEnabled;status.textContent=''
 }
 $('Preview').onclick=async()=>{
  if(!audio.aiEnabled||audio.previewing)return
  const token=++serial
  audio.previewing=true;$('Preview').disabled=true;status.textContent='…';let worker
  try{
   ctx??=new AudioContext();await ctx.resume();playing.forEach(s=>s.stop());playing=[]
   const {scan}=await import('../harmonia/poesis.mjs'),{personal}=await import('../harmonia/personal.mjs')
   const pick=auditions.value==='*'?sel.value:auditions.value
   const text=t('Ο άνεμος φυσά','The wind is calling'),{lex}=await personal(text,lang)
   const part={voice:t('el_solo','af_heart'),words:[],syllables:scan(text,lang,lex).map((a,i)=>({...a,note:[62,65,67,65,64,62][i%6],beats:.42}))}
   if(token!==serial)return;worker=lease(new URL(pick==='chiaki'?'chiaki.mjs':isIris(pick)?'worker.mjs':'../harmonia/phoni.mjs',import.meta.url))
   const list=cast([part],1,pick),vtAtClick=voiceTempo()
   for(const v of list){
    const {rate,pcm}=await new Promise((ok,no)=>{pending=()=>{worker.terminate();no(Error("Cancelled"))};worker.onmessage=e=>e.data.error?no(Error(e.data.error)):ok(e.data);worker.onerror=e=>no(Error(e.message));worker.postMessage(v)})
    if(token!==serial)return;const src=ctx.createBufferSource(),gain=ctx.createGain();gain.gain.value=.65/list.length;const raw=ctx.createBuffer(1,pcm.length,rate);raw.copyToChannel(pcm,0);raw.beats=v.syllables.map(x=>x.beats);src.buffer=phraseVoice(ctx,raw,1,Infinity,vtAtClick);src.connect(gain).connect(ctx.destination);playing.push(src)
   }
   const at=ctx.currentTime+.03;playing.forEach(s=>s.start(at));status.textContent=text
  }catch(e){if(token===serial)status.textContent=String(e)}finally{worker?.park();if(token===serial){pending=null;audio.previewing=false;$('Preview').disabled=!audio.aiEnabled}}
 }
}
