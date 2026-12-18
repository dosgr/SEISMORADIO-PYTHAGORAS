// SPDX-License-Identifier: AGPL-3.0-only
// Only generated singing enters this gate. Instrumental samples and field recordings bypass it.
import {flushVoice} from './pool.mjs'
export function gate(audio,output){
 if(!audio.aiGate){
  const c=audio.context,g=c.createGain()
  g.gain.value=0;g.gain.setTargetAtTime(1,c.currentTime,.018)
  g.connect(output);audio.aiGate=g
 }
 return audio.aiGate
}
export function silence(a){
 const g=a.aiGate
 if(g){
  a.aiGate=null
  g.gain.setTargetAtTime(0,a.context.currentTime,.014)
  setTimeout(()=>g.disconnect(),140)
 }
 a.overlayJob?.abort();a.overlayJob=null
 a.gaiaProgress=null
}
export function controls(a,lang){
 const btn=document.createElement('button'),info=document.createElement('small')
 btn.id='aiToggle';btn.type='button';btn.setAttribute('role','switch')
 info.id='aiProgress';info.setAttribute('role','status')
 document.getElementById('play').closest('.transport').append(btn,info)
 const key='genesis.ai501:'+new URL('../../',import.meta.url).pathname
 let enabled=false
 try{enabled=localStorage.getItem(key)==='1'}catch{}
 a.aiEnabled=enabled
 function show(){
  const el=lang()==='el',on=a.aiEnabled,p=a.gaiaProgress
  const label=(el?'AI Φωνές':'AI Voices')+' · '+(on?'ON':'OFF')
  if(btn.textContent!==label)btn.textContent=label
  if(btn.getAttribute('aria-checked')!==String(on))btn.setAttribute('aria-checked',String(on))
  const preview=document.getElementById('gPreview')
  if(preview&&!a.previewing&&preview.disabled!==!on)preview.disabled=!on
  const message=!on||!a.playing||!p?'':p.error?(el?'Φωνή μη διαθέσιμη':'Voice unavailable'):p.ready?'':(el?'Προετοιμασία':'Preparing')+' '+(p.n?p.done+'/'+p.n:'…')
  if(info.textContent!==message)info.textContent=message
  if(info.hidden!==!message)info.hidden=!message
 }
 a.updateAI=show
 a.setAI=on=>{
  a.aiEnabled=on
  try{localStorage.setItem(key,on?'1':'0')}catch{}
  a.cancelPreview?.()
  a.cancelExport?.();a.voiceDownload?.abort()
  silence(a);a.stopSinging()
  if(a.hRun)a.hRun.refreshVoice()
  else if(a.playing){
   a.queue=[];if(on){a.startSinging(a.layer?.gaia);a.primeOverlay?.()}
  }
  if(!on)flushVoice()
  show()
 }
 btn.onclick=()=>a.setAI(!a.aiEnabled)
 show();setInterval(()=>{if(!document.hidden&&a.playing&&a.aiEnabled)show()},350)
}
