import {catalog,groups} from './gaia/catalog.mjs';
import {mountGaia} from './gaia/ui.mjs';
let gaiaUI;
import {mountOfflineStorage} from './project/offline-storage.mjs';
import {baseIds} from './orchestra/atlas-catalog.mjs';
import {mountInformation} from './inline-information.mjs';
// SPDX-License-Identifier: AGPL-3.0-only
import {EarthAudio} from './harmonia/bridge.mjs';
import {Globe} from './globe.js';
import {mountSharePanel} from './share-panel.mjs';
import {programs} from './orchestra/orchestra-catalog.mjs';
import {mountRestControls} from './project/rest-controls.mjs';
import {atlasChannels} from './orchestra/atlas-catalog.mjs';
import {renderAtlasOptions} from './orchestra/atlas-ui.mjs';
import {STYLE} from './channel-info.js?v=2.0.2';
const proofTools=()=>import('./proof.js?v=2.0.2');
import {mountSupport} from './support.js';
import {deployment} from './deployment.mjs';

const root=new URL('../',import.meta.url);
const preferencesKey=`pythagoras.1.0.1:${root.pathname}:preferences`;
const randomSeeds=()=>[...crypto.getRandomValues(new Uint32Array(2))];
let sessionSeeds=randomSeeds(), voyageUI, mode='radio', modeRequest=0;
const words=await fetch(new URL('words.json?v=5.0.1',import.meta.url)).then(response=>response.json());
const by=id=>document.getElementById(id);
let lang=document.documentElement.lang==='en'?'en':'el';
const word=key=>words[key]?.[lang==='en'?1:0]||key;
const prefs={channel:'ambient',source:'priority',volume:1,mute:false,graphics:true,effects:true,
  rotate:!matchMedia('(prefers-reduced-motion: reduce)').matches,low:innerWidth<730,eco:false,bufferSeconds:150};
try {
  const prior=JSON.parse(localStorage.getItem(preferencesKey)||'{}');
  for(const key of Object.keys(prefs)) if(typeof prior[key]===typeof prefs[key]) prefs[key]=prior[key];
} catch { /* Private browsing can disable local storage. */ }
const knownChannel=id=>Object.hasOwn(STYLE,id)||Object.hasOwn(atlasChannels,id);
const channelName=id=>atlasChannels[id]?.[lang]??STYLE[id]?.name??id;
if(!knownChannel(prefs.channel)) prefs.channel='ambient';
const params=new URLSearchParams(location.search);
const initialChannel=params.get('channel');
let gaia=Object.hasOwn(catalog,initialChannel)?catalog[initialChannel]:null;
if(gaia)prefs.channel=gaia.base;
if(initialChannel&&knownChannel(initialChannel))prefs.channel=initialChannel;
if(!['priority','greece','global'].includes(prefs.source)) prefs.source='priority';
if(![120,150,300].includes(prefs.bufferSeconds))prefs.bufferSeconds=150;
prefs.volume=Math.max(0,Math.min(1,prefs.volume));
const save=()=>{try{localStorage.setItem(preferencesKey,JSON.stringify(prefs));}catch{}};
const DEV=new URLSearchParams(location.search).get('recordings')==='archive';
const engineChoice=by('music-engine'), networkChoice=by('network-mode');
const engineKey='atlas.engine:'+root.pathname;
let engine='atlas',provenance='waitingData',playedOnce=false;
let infiniteChannel=prefs.channel;
try {if(localStorage.getItem(engineKey)==='classic')engine='classic';}catch{}
const manuallyOffline=()=>networkChoice.value==='offline';
if(params.get('engine')==='harmonia')engine='harmonia';
else if(gaia||params.get('engine')==='atlas')engine='atlas';
else if(params.get('engine')==='classic')engine='classic';
const classicRadio=() => engine==='classic';
function applyChannels(){
  renderAtlasOptions(by('channel'),lang);
  const channel=by('channel');
  for(const group of channel.querySelectorAll('optgroup[data-atlas]'))group.disabled=group.hidden=classicRadio();
  for(const id of baseIds){
    const option=[...channel.options].find(item=>item.value===id);
    option.textContent=word(id)+(classicRadio()?' (Classic v2)':'');
  }
  channel.querySelectorAll('[data-gaia]').forEach(node=>node.remove());
  if(!classicRadio())for(const [key,name] of Object.entries(groups)){
    const group=document.createElement('optgroup');group.label=key==='christmas'?'GAIA CHRISTMAS ∞':'GAIA · '+name;group.dataset.gaia=key;
    for(const entry of Object.values(catalog))if((entry.category||entry.group)===key)group.append(new Option(entry[lang],entry.id));
    channel.append(group);
  }
  channel.value=gaia?.id??prefs.channel;
  gaiaUI?.refresh();
  by('orchestra-program').closest('label').hidden=false;
}
if(classicRadio()&&!baseIds.includes(prefs.channel))prefs.channel='ambient';
engineChoice.value=engine;
networkChoice.value='online';
document.body.dataset.networkMode='online';

function elm(type,text,className) {
  const node=document.createElement(type);
  if(text!==undefined) node.textContent=text;
  if(className) node.className=className;
  return node;
}
function name(row) {return row.row[lang==='el'?'el':'en'];}
function flag(code) {return /^[A-Z]{2}$/.test(code)?String.fromCodePoint(...[...code].map(c=>127397+c.charCodeAt(0))):'🌐';}
function text(id,value) {by(id).textContent=value;}
function iso(time,clock=false) {
  if(!Number.isFinite(time)) return '—';
  const date=new Date(time).toISOString();
  return clock?date.slice(11,19)+' UTC':date.slice(0,19).replace('T',' ')+' UTC';
}
function clock(seconds) {
  const value=Math.max(0,Math.floor(seconds));
  const pad=n=>String(n).padStart(2,'0');
  return value>=3600?`${pad(Math.floor(value/3600))}:${pad(Math.floor(value/60)%60)}:${pad(value%60)}`:
    `${pad(Math.floor(value/60))}:${pad(value%60)}`;
}

let records=[], selected='', next=0, updated=NaN, acquisition='waitingData', health='', currentState='stopped';
let activity=new Map(), renderedTime=0, playingFrom=0, editedProof='';
let observedContext, interrupted=false;
const programControl=by('orchestra-program');
const legacyProgramKey='seismoradio.orchestra-program';
const programKey=legacyProgramKey+':'+root.pathname;
let program='original';
try {const saved=localStorage.getItem(programKey)??localStorage.getItem(legacyProgramKey);if(Object.hasOwn(programs,saved))program=saved;} catch {}
for(const [id,names] of Object.entries(programs))programControl.add(new Option(names[document.documentElement.lang==='el'?'el':'en'],id));
programControl.value=program;
const audio=new EarthAudio(state=>{if(state==='paused'&&audio.hEnded&&playingFrom){renderedTime+=(performance.now()-playingFrom)/1000;playingFrom=0;audio.hEnded=false}currentState=state;renderPlayer();audio.updateAI?.();});
audio.initialSeed=sessionSeeds[0];audio.program=program;
audio.onScoreSeed=seed=>{sessionSeeds=[seed,(Math.imul(seed,2654435761)^sessionSeeds[1])>>>0]};
audio.engine=engine;audio.channel=prefs.channel;audio.volume=prefs.volume;audio.muted=prefs.mute;audio.bufferSeconds=prefs.bufferSeconds;
const globe=new Globe(by('stage'),by('earth'),by('markers'),selectStation);
by('stage').classList.remove('fallback');
const worker=new Worker(new URL('data-worker.js',import.meta.url),{type:'module'});
worker.onmessage=({data})=>{
  if(data.name==='records'&&data.mode===prefs.source) {
    provenance=data.provenance??'waitingData';
    records=data.records;next=data.next;updated=records.length?Math.max(...records.map(row=>row.received)):NaN; acquisition=data.state;
    if(records.some(row=>row.transport==='SeedLink relay'&&row.availability==='recent'))health='connected';
    if(selected&&!records.some(row=>row.id===selected))selected='';
    audio.setRows(records);
    if(audio.playing&&records.length&&currentState==='waitingData') currentState='playing';
    renderStations();renderPlayer();
  } else if(data.name==='health') {health=data.state;}
  else if(data.name==='problem') {acquisition='dataError';renderPlayer();}
};
worker.onerror=()=>{acquisition='dataError';renderPlayer();};
worker.postMessage({name:'begin',mode:prefs.source,archiveOnly:DEV,forceHistory:DEV,online:navigator.onLine,seed:audio.initialSeed,relayEnabled:deployment.relayEnabled===true});

function setConnection(){
  document.body.dataset.networkMode=manuallyOffline()?'offline':'online';
  dispatchEvent(new Event('atlasconnection'));
  worker.postMessage({name:'connection',online:navigator.onLine,archiveOnly:DEV||manuallyOffline()});
  renderPlayer();
}
networkChoice.addEventListener('change',setConnection);
addEventListener('online',setConnection);
addEventListener('offline',setConnection);
mountOfflineStorage();

engineChoice.addEventListener('change',async()=>{
  if(engine===engineChoice.value)return;
  if(engine==='atlas')infiniteChannel=prefs.channel;
  if(engineChoice.value==='classic'||engine==='classic')gaia=null;engine=engineChoice.value;
  try {if(engine!=='harmonia')localStorage.setItem(engineKey,engine);}catch{}
  if(classicRadio()&&!baseIds.includes(prefs.channel))prefs.channel='ambient';
  if(!classicRadio()&&infiniteChannel)prefs.channel=gaia?.base??infiniteChannel;
  if(classicRadio()&&baseIds.includes(engineChoice.dataset.requested))prefs.channel=engineChoice.dataset.requested
  delete engineChoice.dataset.requested
  audio.engine=engine;displayHarmonia();
  audio.channel=prefs.channel;
  applyChannels();renderPlayer();save();
  if(audio.playing){
    try{await audio.start(prefs.channel,true);}
    catch{audio.pause();currentState='audioError';renderPlayer();}
  }
  by('channel').dispatchEvent(new Event('atlas-channel-options'));
  updateMedia();
});

function line(canvas, values) {
  const ctx=canvas.getContext('2d'), w=canvas.width,h=canvas.height;
  ctx.clearRect(0,0,w,h);
  ctx.strokeStyle='#6d9bb04a';ctx.beginPath();ctx.moveTo(0,h/2);ctx.lineTo(w,h/2);ctx.stroke();
  const max=Math.max(1,...values.map(Math.abs));
  ctx.strokeStyle='#71e9e9';ctx.lineWidth=canvas.classList.contains('detail-wave')?1.4:2;
  ctx.beginPath();
  values.forEach((value,i)=>{
    const x=i/(values.length-1)*w,y=h/2-(value/max)*h*.445;
    if(i===0)ctx.moveTo(x,y); else ctx.lineTo(x,y);
  });ctx.stroke();
}

function selectStation(id) {
  selected=id;
  const row=records.find(item=>item.id===id);
  if(row) globe.focus(row.row.lat,row.row.lon);
  renderStations();
}

function renderStations() {
  const list=by('station-list'), focused=document.activeElement?.dataset.station;
  const labels=typeof Intl.DisplayNames==='function'?new Intl.DisplayNames([lang],{type:'region'}):{of:code=>code};
  const greece=records.filter(row=>row.row.cc==='GR').length;
  text('total-count',records.length);text('greek-count',greece);text('world-count',records.length-greece);
  if(!records.length) list.replaceChildren(elm('p',word('noRows')));
  else list.replaceChildren(...records.map(item=>{
    const control=elm('button',undefined,'station-card');
    control.type='button';control.dataset.station=item.id;
    control.setAttribute('aria-pressed',String(item.id===selected));
    const mark=elm('span',flag(item.row.cc),'flag');mark.setAttribute('aria-hidden','true');
    const caption=elm('span',undefined,'station-name');
    caption.append(elm('strong',name(item)),elm('small',item.id));
    const canvas=elm('canvas',undefined,'wave-mini');canvas.width=112;canvas.height=34;canvas.setAttribute('aria-hidden','true');
    const status=elm('span',word(item.availability),'card-status');status.dataset.state=item.availability;
    control.append(mark,caption,canvas,status);
    control.addEventListener('click',()=>selectStation(item.id));
    line(canvas,item.waveform);
    return control;
  }));
  if(focused) [...list.children].find(button=>button.dataset.station===focused)?.focus({preventScroll:true});
  globe.setStations(records,selected);
  const expanded=by('station-details'), item=records.find(row=>row.id===selected);
  if(!item) {expanded.replaceChildren(elm('p',word('selectStation')));return;}
  const heading=elm('h3',`${name(item)} · ${item.id}`);
  const wave=elm('canvas',undefined,'detail-wave');wave.width=360;wave.height=58;
  wave.setAttribute('role','img');wave.setAttribute('aria-label',word('waveform'));
  const info=elm('dl',undefined,'detail-grid');
  function add(key,value,wide=false) {
    const cell=elm('div',undefined,wide?'wide':undefined), detail=elm('dd');
    if(value instanceof Node)detail.append(value);else detail.textContent=value;
    cell.append(elm('dt',word(key)),detail);info.append(cell);
  }
  add('waveform',wave,true);
  add('country',`${flag(item.row.cc)} ${labels.of(item.row.cc)}`);
  add('place',`${item.row.lat.toFixed(3)}, ${item.row.lon.toFixed(3)}`);
  add('network',`${item.id.split('.')[0]} / ${item.id.split('.').at(-1)}`);
  add('provider',item.row.label);
  const instrument=elm('span','—');instrument.id='active-instrument';add('instrument',instrument);
  const activityMeter=elm('meter');activityMeter.min=0;activityMeter.max=1;activityMeter.value=activity.get(item.id)||0;
  activityMeter.id='instrument-activity';activityMeter.setAttribute('aria-label',word('activity'));
  add('activity',activityMeter);
  add('collected',iso(item.received));
  add('delay',clock((Date.now()-item.windowEnd)/1000));
  add('window',`${iso(item.windowStart)} – ${iso(item.windowEnd,true)}`,true);
  add('status',word(item.availability));add('transfer',item.transport);
  add('validation',word('valid'));add('size',`${(item.size/1024).toFixed(1)} KiB`);
  add('SHA-256',elm('code',item.sha256),true);
  expanded.replaceChildren(heading,info);line(wave,item.waveform);
}

function renderPlayer() {
  const current=records.find(row=>row.availability==='recent')?.availability||
    records.find(row=>row.availability==='delayed')?.availability||records[0]?.availability||acquisition;
  const badge=by('data-badge');badge.dataset.state=current;
  const names={live:'liveWave',recent:'recentWave',cached:'cachedWave',historical:'historicalWave'};
  text('data-state',word(names[provenance]??current));
  text('connection-state',word(manuallyOffline()?'offlineManual':navigator.onLine?'connectionUp':'connectionDown'));
  if(audio.playing&&audio.rows.length&&currentState==='playing'&&audio.context?.state==='running')playedOnce=true;
  by('play-cue').hidden=playedOnce;
  text('engine-state',word(interrupted?'audioInterrupted':currentState)+(audio.playing&&audio.quality==='synthetic'?` · ${word('synthetic')}`:''));
  text('track-name',gaia?.[lang]??channelName(prefs.channel));
  const loading=audio.playing&&!interrupted&&['loadingAudio','waitingData'].includes(currentState)
  by('play').setAttribute('aria-busy',String(loading))
  by('play').dataset.playing=String(audio.playing&&!interrupted);
  by('sea-play').hidden=audio.playing&&!interrupted;
  by('sea-play').textContent=word(interrupted?'resume':'voyageStart');
  by('play').setAttribute('aria-label',loading?(lang==='el'?'Προετοιμασία · Ακύρωση':'Loading · Cancel'):word(interrupted?'resume':audio.playing?'pause':'play'));
  by('mute').setAttribute('aria-pressed',String(prefs.mute));
  by('mute').setAttribute('aria-label',word(prefs.mute?'unmute':'mute'));
  text('mute',prefs.mute?'◖×':'◖))');
}
let adaptiveLow=navigator.connection?.saveData||navigator.deviceMemory<=2||navigator.hardwareConcurrency<=2
let frames=0,slow=0,lastFrame=0
function assess(t){
 if(document.hidden){lastFrame=0;return}
 if(lastFrame&&t-lastFrame>48)slow++
 lastFrame=t
 if(++frames===100){if(slow>23&&!adaptiveLow){adaptiveLow=true;settings()}return}
 requestAnimationFrame(assess)
}
if(!adaptiveLow)requestAnimationFrame(assess)
function settings() {
  const night=document.body.classList.contains('night-listening');
  globe.setSettings({graphics:prefs.graphics&&!prefs.eco&&!night,effects:prefs.effects&&!prefs.eco&&!night,rotate:prefs.rotate&&!night,low:adaptiveLow||prefs.low||prefs.eco||night});
  save();
}
for(const key of ['graphics','effects','rotate','low','eco']) {
  by(key).checked=prefs[key];
  by(key).addEventListener('change',()=>{prefs[key]=by(key).checked;settings();});
}
mountRestControls(()=>{if(audio.playing)audio.pause(2.4);},root.pathname);
document.addEventListener('nightappearance',settings);
settings();
applyChannels();
by('source').value=prefs.source;
by('volume').value=prefs.volume;
const plus20=by('boost20');
plus20.setAttribute('aria-pressed',String(audio.plus20));
plus20.onclick=()=>{
  audio.setPlus20(!audio.plus20);
  plus20.setAttribute('aria-pressed',String(audio.plus20));
  try{localStorage.setItem('genesis.plus20',audio.plus20?'1':'0')}catch{}
};
by('buffer-setting').value=String(prefs.bufferSeconds);
by('buffer-setting').addEventListener('change',()=>{
  prefs.bufferSeconds=Number(by('buffer-setting').value);
  audio.bufferSeconds=prefs.bufferSeconds;
  if(audio.queue)audio.queue=[];
  audio.fill();save();
});
by('play').addEventListener('click',togglePlay);
by('sea-play').addEventListener('click',togglePlay);
function syncAudioContext() {
  const state=audio.context?.state;
  interrupted=audio.playing&&Boolean(audio.layer)&&(state==='interrupted'||state==='suspended');
  if(state==='running'&&audio.playing)audio.tick();
  renderPlayer();updateMedia();
}
function observeAudioContext() {
  if(!audio.context||observedContext===audio.context)return;
  observedContext?.removeEventListener('statechange',syncAudioContext);
  observedContext=audio.context;
  observedContext.addEventListener('statechange',syncAudioContext);
}
async function resumeAudio() {
  try {await audio.context?.resume();}
  catch { /* An explicit Play gesture remains available. */ }
  syncAudioContext();
}
async function togglePlay() {
  if(audio.playing) {
    if(interrupted){await resumeAudio();return;}
    renderedTime+=(performance.now()-playingFrom)/1000;playingFrom=0;
    audio.pause();syncAudioContext();return;
  }
  if(!(window.AudioContext||window.webkitAudioContext)){currentState='audioError';renderPlayer();return;}
  if(navigator.audioSession) {
    try {navigator.audioSession.type='playback';} catch { /* API is optional. */ }
  }
  playingFrom=performance.now();
  try {
    const start=audio.start(prefs.channel);
    observeAudioContext();
    await start;
  } catch {audio.pause();currentState='audioError';playingFrom=0;}
  syncAudioContext();
}
function updateMedia() {
  if('mediaSession' in navigator) {
    try {
      navigator.mediaSession.metadata=new MediaMetadata({title:gaia?.[lang]??channelName(prefs.channel),
        artist:`${word('brand')} · dOs.Gr`,artwork:[{src:new URL('assets/apple-touch-icon.png',root).href,sizes:'180x180',type:'image/png'}]});
      navigator.mediaSession.playbackState=audio.playing&&!interrupted?'playing':'paused';
      navigator.mediaSession.setActionHandler('play',()=>{if(!audio.playing||interrupted)togglePlay();});
      navigator.mediaSession.setActionHandler('pause',()=>{if(audio.playing&&!interrupted)togglePlay();});
    } catch { /* Media Session support is optional. */ }
  }
}
programControl.addEventListener('change',()=>{
  audio.setProgram(programControl.value);
  try {localStorage.setItem(programKey,programControl.value);} catch {}
});
by('channel').addEventListener('change',async()=>{
  gaia=catalog[by('channel').value]??null;
  prefs.channel=gaia?.base??by('channel').value;gaiaUI?.refresh();if(!classicRadio())infiniteChannel=prefs.channel;save();
  audio.channel=prefs.channel;
  try {if(audio.playing)await audio.start(prefs.channel,true);}
  catch {audio.pause();currentState='audioError';}
  renderStations();renderPlayer();updateMedia();
});
by('source').addEventListener('change',()=>{
  prefs.source=by('source').value;records=[];selected='';acquisition='waitingData';health='';
  // Retain already scheduled score while the new station selection arrives.
  save();
  worker.postMessage({name:'mode',mode:prefs.source});renderStations();renderPlayer();
});
by('mute').addEventListener('click',()=>{prefs.mute=!prefs.mute;audio.setVolume(prefs.volume,prefs.mute);save();renderPlayer();});
by('volume').addEventListener('input',()=>{prefs.volume=Number(by('volume').value);audio.setVolume(prefs.volume,prefs.mute);save();});
by('refresh').addEventListener('click',()=>{
  if(DEV||manuallyOffline()||!navigator.onLine)return;
  worker.postMessage({name:'snapshot'});
  by('refresh').animate([{transform:'rotate(0)'},{transform:'rotate(360deg)'}],{duration:500});
});
by('zoom-plus').addEventListener('click',()=>globe.changeZoom(1.13));
by('zoom-minus').addEventListener('click',()=>globe.changeZoom(.884));
by('map-reset').addEventListener('click',()=>globe.focus(38,24));
const dashboard=by('dashboard');
const fullscreen=by('fullscreen');
function expanded() {return document.fullscreenElement===dashboard||dashboard.classList.contains('expanded');}
function syncFullscreen() {
  fullscreen.setAttribute('aria-pressed',String(expanded()));
  fullscreen.setAttribute('aria-label',word(expanded()?'exitFullscreen':'fullscreen'));
}
function expandInPage(value) {
  dashboard.classList.toggle('expanded',value);
  document.body.classList.toggle('player-expanded',value);
  syncFullscreen();
}
fullscreen.addEventListener('click',async()=>{
  if(dashboard.classList.contains('expanded')){expandInPage(false);return;}
  if(document.fullscreenElement===dashboard){await document.exitFullscreen?.();return;}
  if(dashboard.requestFullscreen&&!matchMedia('(pointer:coarse)').matches) {
    try {await dashboard.requestFullscreen();return;}
    catch { /* iPhone and embedded browsers can restrict DOM fullscreen. */ }
  }
  expandInPage(true);
});
document.addEventListener('fullscreenchange',syncFullscreen);
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&dashboard.classList.contains('expanded'))expandInPage(false);
});

const spectrum=by('frequency'), ctx=spectrum.getContext('2d'), bins=new Uint8Array(128);
function renderSpectrum() {
  ctx.clearRect(0,0,spectrum.width,spectrum.height);
  if(audio.analyzer&&audio.playing) audio.analyzer.getByteFrequencyData(bins);
  else bins.fill(0);
  spectrum.dataset.active=String(bins.some(value=>value>12));
  const width=spectrum.width/74;
  for(let i=0;i<74;i++) {
    const idx=Math.floor((i/73)**1.56*111);
    const v=bins[idx]/255,h=Math.max(1.15,v*spectrum.height*.94);
    ctx.fillStyle=v>.01?`rgba(106,234,244,${.28+v*.63})`:'#2a445b';
    ctx.fillRect(i*width,spectrum.height-h,width*.64,h);
  }
}
let globeVisible=true, spectrumVisible=true;
function syncVisibility() {
  globe.setPaused(document.hidden||!globeVisible||mode!=='radio');
}
if('IntersectionObserver' in window) {
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries) {
      if(entry.target===globe.stage)globeVisible=entry.isIntersecting;
      else spectrumVisible=entry.isIntersecting;
    }
    syncVisibility();
  });
  observer.observe(globe.stage);observer.observe(spectrum);
}
setInterval(()=>{
  if(document.hidden||interrupted)return;
  const meter=by('instrument-activity');
  if(audio.playing&&(meter||globeVisible&&globe.visible&&globe.effects)) {
    const now=audio.context?.currentTime||0;
    activity=new Map();
    let playedInstrument='';
    for(const item of audio.activity) if(item.t<=now&&now-item.t<=1.2) {
      if(item.id===selected) playedInstrument=item.instrument;
      const strength=item.velocity/110*Math.exp(-3.2*(now-item.t));
      activity.set(item.id,Math.max(strength,activity.get(item.id)||0));
    }
    globe.activity=activity;
    if(meter){
      meter.value=activity.get(selected)||0;
      const instrument=playedInstrument?word(playedInstrument):'—';
      if(by('active-instrument').textContent!==instrument) text('active-instrument',instrument);
    }
  }
  if(meter&&!audio.playing){meter.value=0;if(by('active-instrument').textContent!=='—')text('active-instrument','—');}
  if(!prefs.eco&&!document.body.classList.contains('night-listening')&&spectrumVisible&&(audio.playing||spectrum.dataset.active!=='false'))renderSpectrum();
},70);
setInterval(()=>{
  if(prefs.eco&&!document.hidden&&!document.body.classList.contains('night-listening')&&spectrumVisible)renderSpectrum();
  const extra=playingFrom?(performance.now()-playingFrom)/1000:0;
  text('elapsed',clock(renderedTime+extra));text('last-update',iso(updated,true));text('next-update',next?clock((next-Date.now())/1000):'—');
  const available=audio.queue?.length?audio.queue.at(-1).end-(audio.context?.currentTime||0):0;
  text('buffer',available>0?clock(available):'—');text('connection',word(health||acquisition));
},1000);
document.addEventListener('visibilitychange',()=>{
  syncVisibility();
  if(!document.hidden&&audio.playing&&['suspended','interrupted'].includes(audio.context?.state))resumeAudio();
});

by('export').addEventListener('click',async()=>{
  if(gaia||engine==='harmonia'){text('proof-status',lang==='el'?'Η εξαγωγή αποδεικτικών διατίθεται για Atlas και Classic.':'Proof export is available for Atlas and Classic.');return;}
  const bundle=audio.proof();
  if(!bundle.frames.length){editedProof='proofEmpty';text('proof-status',word(editedProof));return;}
  const {encodeProof}=await proofTools();
  const url=URL.createObjectURL(new Blob([JSON.stringify(encodeProof(bundle),null,2)],{type:'application/json'}));
  const anchor=elm('a');anchor.href=url;anchor.download='pythagoras-v1-seismic-evidence.json';
  anchor.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
});
by('verify').addEventListener('change',async()=>{
  const file=by('verify').files[0];
  if(!file)return;
  try {if(file.size>35_000_000)throw Error('size');const proof=JSON.parse(await file.text());await (await proofTools()).verifyProof(proof);
    editedProof='proofOk';}
  catch {editedProof='proofFail';}
  text('proof-status',word(editedProof));by('verify').value='';
});

function translate(nextLanguage,push=false) {
  lang=nextLanguage;
  document.documentElement.lang=lang;audio.genesisTranslate?.(lang);audio.updateAI?.();
  applyChannels();
  for(const option of programControl.options)option.textContent=programs[option.value][lang];
  const target=new URL(lang==='en'?'en/':'./',root);
  for(const node of document.querySelectorAll('[data-copy]')) node.textContent=word(node.dataset.copy);
  for(const node of document.querySelectorAll('[data-label]')) node.setAttribute('aria-label',word(node.dataset.label));
  by('refresh').title=word('dataCheck');
  by('footer-donate').hidden=by('support-creativity').hidden;
  for(const code of ['el','en']) {
    const link=by(`language-${code}`);
    const url=new URL(code==='en'?'en/':'./',root);
    url.search=location.search;link.href=url;
    if(code===lang)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
  }
  by('foot-harmonia').href=new URL('docs/HARMONIA-'+lang+'.html',root);
  by('docs-link').href=new URL(lang==='en'?'README.html':'README.el.html',root);
  document.title=word('title');
  const publicRoot=document.querySelector('link[hreflang="x-default"]').href;
  const prod=new URL(lang==='en'?'en/':'./',publicRoot);
  const image=new URL('assets/og-'+lang+'.png',publicRoot).href;
  by('guide-link').href=new URL(`docs/GUIDE-${lang.toUpperCase()}.html`,root);
  by('dedication-link').href=new URL(lang==='en'?'en/dedication/':'dedication/',root);
  by('card-agents').href=new URL(`docs/AGENTS-${lang.toUpperCase()}.html`,root);
  by('future-link').href=new URL(`docs/FUTURE-${lang.toUpperCase()}.html`,root);
  by('agent-link').href=new URL(`docs/AGENTS-${lang.toUpperCase()}.html`,root);
  for(const id of ['top-guide','a1-guide','foot-guide','card-guide'])by(id).href=new URL(`docs/GUIDE-${lang.toUpperCase()}.html`,root);
  for(const id of ['a1-agent','foot-agent'])by(id).href=new URL(`docs/AGENTS-${lang.toUpperCase()}.html`,root);
  by('foot-health').href=new URL(`health.html?lang=${lang}`,root);
  for(const [id,hash] of [['card-rank',''],['top-rank',''],['foot-rank',''],['foot-top','#top'],['foot-export','#downloads']])
    by(id).href=new URL(`leaderboard.html?lang=${lang}${hash}`,root);

  voyageUI?.translate();
  const values={
    'meta[name=description]':word('description'),
    'meta[property="og:title"]':word('title'),
    'meta[property="og:site_name"]':word('brand'),
    'meta[property="og:description"]':word('description'),
    'meta[property="og:image"]':image,
    'meta[property="og:image:secure_url"]':image,
    'meta[property="og:image:alt"]':word('imageAlt'),
    'meta[property="og:url"]':prod.href,
    'meta[property="og:locale"]':lang==='en'?'en_GB':'el_GR',
    'meta[property="og:locale:alternate"]':lang==='en'?'el_GR':'en_GB',
    'meta[name="twitter:title"]':word('title'),
    'meta[name="twitter:description"]':word('description'),
    'meta[name="twitter:image"]':image,
    'meta[name="twitter:image:alt"]':word('imageAlt'),
  };
  document.querySelector('link[rel=canonical]').href=prod.href;
  for(const [selector,value] of Object.entries(values))document.querySelector(selector).content=value;
  const rawSchema=document.querySelector('script[type="application/ld+json"]');
  const schema=JSON.parse(rawSchema.textContent);
  const names={name:word('brand'),alternateName:words.brand[lang==='en'?0:1]};
  Object.assign(schema['@graph'][0],names);
  Object.assign(schema['@graph'][1],names,{'@id':prod.href+'#application',url:prod.href,inLanguage:lang,
    description:word('description'),image});
  rawSchema.textContent=JSON.stringify(schema);
  if(push&&location.pathname.endsWith('/widgets/embed.php')){const here=new URL(location.href);here.searchParams.set('lang',lang);history.pushState(null,'',here);}else if(push){target.search=location.search;target.hash=location.hash;history.pushState(null,'',target);}
  if(editedProof)text('proof-status',word(editedProof));
  renderStations();renderPlayer();syncFullscreen();
  if(audio.playing)updateMedia();
}
for(const lang of ['el','en']) by(`language-${lang}`).addEventListener('click',event=>{
  if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();translate(lang,true);audio.hTranslate?.(lang);
});
window.addEventListener('popstate',()=>translate(/\/en\/?$/.test(location.pathname)?'en':'el'));
function anchor() {
  const id=location.hash.slice(1);
  const detail=by(id);
  if(detail?.tagName==='DETAILS')detail.open=true;
}
window.addEventListener('hashchange',anchor);anchor();
mountSupport(document,root,word,window.SEISMORADIO_DONATE_CONFIG);
by('footer-donate').addEventListener('click',event=>{
  event.preventDefault();
  if(by('donate').hidden)by('donate-button').click();
  by('donate').open=true;by('donate').scrollIntoView({block:'nearest'});
});
if(deployment.repositoryPublished){
  const repo=document.querySelector('[data-official-repository]');
  repo.href='https://github.com/dosgr/SEISMORADIO-PYTHAGORAS';
  repo.target='_blank';repo.rel='noopener noreferrer';repo.hidden=false;
}
translate(lang);
mountInformation(root);

let voyageLoading;
async function setVoyageMode(next) {
  const request=++modeRequest;
  try {
    if(next!=='radio'&&!voyageUI) {
      voyageLoading??=import('./voyage/player.mjs').then(({mountVoyage})=>
        mountVoyage({audio,by,word,scope:root.pathname,getSeeds:()=>sessionSeeds,
          restart:restartVoyage,getSource:()=>prefs.source,setMode:setVoyageMode}));
      voyageUI=await voyageLoading;
    }
  } catch (error) {
    console.warn('Pythagoras: cannot initialize the voyage',error);
    voyageLoading=null;by('share-status').textContent=word('seaUnavailable');return;
  }
  if(request!==modeRequest)return;
  mode=next;
  by('voyage').hidden=mode==='radio';by('radio-visual').hidden=mode!=='radio';
  for(const button of document.querySelectorAll('button[data-mode]'))
    button.setAttribute('aria-pressed',String(button.dataset.mode===mode));
  voyageUI?.show(mode);
  if(mode==='player'&&matchMedia('(max-width:760px)').matches)requestAnimationFrame(()=>by('sea-window').scrollIntoView({block:'start'}));
  syncVisibility();
}
function restartVoyage(row) {
  sessionSeeds=row?.seeds ?? randomSeeds();
  audio.pause();
  if(row?.before?.channel) {
    engine=row.algorithm==='harmonia-4'?'harmonia':row.algorithm==='section-score-2.0.2'?'classic':'atlas';
    audio.engine=engine;engineChoice.value=engine;displayHarmonia();
    gaia=catalog[row.before.gaia]??null;prefs.channel=row.before.channel;applyChannels();
  }
  if(row?.algorithm==='harmonia-4'){
    audio.initialSeed=sessionSeeds[0];audio.hResume=row.before.resume
    if(audio.hResume)audio.hRestore?.(audio.hResume.meta)
  }else audio.resetOdyssey(sessionSeeds[0],row?.before,row?.channelStates);
  if(row?.source&&row.source!==prefs.source){
    by('source').value=row.source;by('source').dispatchEvent(new Event('change'));
  }
  renderedTime=0;
  return togglePlay();
}
for(const button of document.querySelectorAll('button[data-mode]'))
  button.addEventListener('click',()=>{
    if(button.dataset.mode==='player'&&!audio.playing)togglePlay();
    setVoyageMode(button.dataset.mode);
  });
const sea=by('sea-window');
by('sea-full').addEventListener('click',async()=>{
  if(document.fullscreenElement===sea){await document.exitFullscreen();return;}
  if(sea.classList.contains('sea-expanded')){sea.classList.remove('sea-expanded');return;}
  try{if(sea.requestFullscreen){await sea.requestFullscreen();return;}}catch{}
  sea.classList.add('sea-expanded');
});
window.addEventListener('keydown',event=>{
  if(['Escape','BrowserBack','GoBack'].includes(event.key))sea.classList.remove('sea-expanded');
  if(['MediaPlayPause','MediaPlay','MediaPause'].includes(event.key)){
    if(event.key==='MediaPlayPause'||event.key==='MediaPlay'&&!audio.playing||event.key==='MediaPause'&&audio.playing){
      event.preventDefault();togglePlay();
    }
  }
});
gaiaUI=mountGaia({by,audio,root,params,entry:()=>gaia,lang:()=>lang,mode:()=>mode,setVoyageMode});
mountSharePanel(root,by('channel'));
audio.hId=()=>gaia?.id||prefs.channel
let harmoniaPanel
function displayHarmonia(){
 if(harmoniaPanel)harmoniaPanel.hidden=engine!=='harmonia'
 if(engine==='harmonia'&&!harmoniaPanel){
  harmoniaPanel=document.createElement('details');harmoniaPanel.className='settings';harmoniaPanel.open=true
  harmoniaPanel.id='harmonia';by('settings').before(harmoniaPanel)
  import('./harmonia/ui.mjs').then(m=>m.mount(audio,harmoniaPanel,by,lang)).catch(e=>{harmoniaPanel.textContent=String(e)})
 }
}
displayHarmonia()
import {mountGenesis} from './genesis/ui.mjs';mountGenesis(audio,lang)
import {controls} from './genesis/optional.mjs'
import {navigation} from './genesis/navigation.mjs'
controls(audio,()=>lang)
navigation(by('channel'))
