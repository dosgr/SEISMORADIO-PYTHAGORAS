import {tree} from "../genesis/tree.mjs"
// SPDX-License-Identifier: AGPL-3.0-only
import {atlasChannels} from '../orchestra/atlas-catalog.mjs';
import {difficulties,extract,grade,levelOf,makePuzzle,modes,pitch,structure} from './model.mjs';
import {image,palettes} from './art.mjs';
import {mountPlayfield} from './playfield.mjs';
import {advance} from './challenges.mjs';
const newModes=['odyssey',...advance,'infinity'];
const legacy=modes.filter(kind=>kind!=='infinity');

const names=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const labels={
  odyssey:['Οδύσσεια','Odyssey'],copy:['Αντιγραφή','Copy'],complete:['Συμπλήρωση','Complete'],melody:['Μελωδία','Melody'],
  harmony:['Αρμονία','Harmony'],memory:['Μνήμη','Memory'],rhythm:['Ρυθμός','Rhythm'],quiz:['Κουίζ','Geometry Quiz'],infinity:['Άπειρο ∞','Infinity ∞'],
  relax:['Χαλάρωση','Relax'],easy:['Εύκολο','Easy'],normal:['Κανονικό','Normal'],hard:['Δύσκολο','Hard'],expert:['Έμπειρος','Expert'],master:['Δάσκαλος','Master'],adaptive:['Προσαρμογή','Adaptive'],
  challenge:['Νέα πρόκληση','New challenge'],submit:['Έλεγχος','Submit'],clear:['Καθαρισμός','Clear'],hide:['Έτοιμος · κρύψε τη σειρά','Ready · hide sequence'],listen:['Άκου τους φθόγγους','Audition pitches'],
  wait:['Ξεκίνα τη μουσική και περίμενε την πρώτη καταγεγραμμένη φράση.','Start the music and wait for the first committed phrase.'],
  nextRhythm:['Ένα πάτημα ανά παλμό. Περίμενε την ένδειξη.','Tap once per beat. Wait for the cue.'],
  rhythmWait:['Περιμένουμε τους επόμενους παλμούς της παρτιτούρας…','Waiting for the next score beats…'],
  tap:['ΠΑΛΜΟΣ','TAP'],hit:['ΤΩΡΑ','NOW'],missed:['Ο ρυθμός διακόπηκε. Ξεκίνα νέο γύρο.','Timing was interrupted. Start a new round.'],
  reconstruct:['Επίλεξε τους φθόγγους που ηχούν μαζί στο επιλεγμένο σημείο.','Select the pitches sounding together at the selected point.'],
  remember:['Κράτησε τη σειρά της κύριας φωνής και επανάλαβέ τη.','Remember and repeat this sequence from the lead voice.'],
  solved:['Λύθηκε','Solved'],retry:['Δοκίμασε ξανά','Try again'],auto:['Ο πιλότος λύνει γρίφους από την παρτιτούρα. Τα σκορ του καταγράφονται χωριστά.','Autopilot solves puzzles from the score. It records scores separately.'],
  observe:['Η επόμενη φράση αλλάζει το σχέδιο.','The next phrase changes the drawing.'],
  capture:['Κράτησε στρώση','Capture layer'],rotate:['Περιστροφή 30°','Rotate 30°'],stash:['Αποθήκευση έργου','Save artwork'],gallery:['Συλλογή','Collection'],
  shareArt:['Κοινοποίηση εικόνας','Share image'],
  made:['Τοπική συλλογή','Local collection'],delete:['Διαγραφή','Delete'],collectionLimit:['Μέχρι 24 έργα. Διάγραψε ένα έργο για να συνεχίσεις.','Your collection holds up to 24 works. Delete one to save another.'],
  snapshot:['Έργο από παρτιτούρα','Artwork from score'],segment:['Τμήμα','Segment'],advance:['Επόμενο τμήμα','Next segment'],nextLevel:['Επόμενο επίπεδο','Next level'],
  quizRule:['Ποιο σημείο φτάνεις ανεβαίνοντας ημιτόνια;','Which point do you reach by moving clockwise in semitones?'],
  rules:['mod 12. T: πρόσθεση k · I: k−φωνή · S: ανταλλαγή · M: άθροισμα φωνών+k. Γράψε Α,Β σε κάθε ◆ και στο τέλος, με κενά.','mod 12. T: add k · I: k−voice · S: swap · M: sum voices+k. Enter A,B at each ◆ and at the end, separated by spaces.'],
  calibration:['Διόρθωση εισόδου (ms)','Input timing offset (ms)'], practice:['Εξάσκηση χωρίς χρονόμετρο · ακολούθησε τη σειρά','Untimed practice · follow the sequence'],
  entry:['Απαντήσεις 0–11','Answers 0–11'],invalid:['Έλεγξε το επίπεδο ή τη μορφή της απάντησης.','Check the level or answer format.'],
  human:['Άνθρωπος','Human'],pilot:['Πιλότος','Autopilot'],landmarks:['Χρόνος · φθόγγοι παρτιτούρας','Time · score pitches'],
  saved:['Το σημείο αποθηκεύτηκε σε αυτόν τον browser.','Checkpoint saved in this browser.'],
  saveFailed:['Ο browser δεν επέτρεψε την αποθήκευση.','The browser could not save this item.']
};
function diagram(values) {
  const size=120, center=60;
  const point=n=>[center+Math.sin(n*Math.PI/6)*45,center-Math.cos(n*Math.PI/6)*45];
  const dots=names.map((_,n)=>{
    const [x,y]=point(n);
    return `<circle cx="${x}" cy="${y}" r="2.2" fill="#7095ad"/>`;
  }).join('');
  const points=values.map(n=>point(n).join(',')).join(' ');
  return `<svg width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true"><circle cx="${center}" cy="${center}" r="45" fill="none" stroke="#486c87"/>${dots}<polygon points="${points}" fill="#76e3d433" stroke="#76e3d4" stroke-width="1.5"/></svg>`;
}
const el=(tag,content)=>Object.assign(document.createElement(tag),{textContent:content??''});
const store=(key,value)=>{try {localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}};
const load=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
const options=(node,values,selected,t)=>{
  node.replaceChildren(...values.map(value=>new Option(t(value),value,false,value===selected)));
};
export function mountVoyage({audio,by,word,scope,getSeeds,restart,getSource,setMode}) {
  const local='pythagoras.1.0.1.voyage:'+scope+':';
  const saveKey=local+'checkpoint', galleryKey=local+'gallery', scoresKey=local+'scores';
  const t=k=>labels[k]?.[document.documentElement.lang==='en'?1:0]??k;
  const modeBox=by('py-mode'), diff=by('py-difficulty'), level=by('py-level');
  const controls=by('py-controls'), inputs=by('py-inputs'), task=by('py-task'), notice=by('py-feedback');
  const canvas=by('py-art'), heading=by('py-art-name'), caption=by('py-channel');
  const reduce=by('reduce-voyage'), quality=by('sea-quality'), save=by('save-odyssey');
  reduce.checked=matchMedia('(prefers-reduced-motion: reduce)').matches;
  save.checked=Boolean(load(saveKey,null));
  const models=new WeakMap();
  let scene='radio',frame,model,layer,artKey='',visualTimer=0,round,asked=0,answer=[],phase='',streak=0;
  let originModel=null,infinitySeed=0, calibration=load(local+'calibration',0);
  let layers=load(local+'mosaic',[]).filter(layer=>layer?.shape),selected='',gallery=load(galleryKey,[]),scores=load(scoresKey,{human:0,pilot:0}), lastAuto='', lastSaved='';
  const artModel=f=>{if(!models.has(f))models.set(f,extract(f.phrase));return models.get(f);};
  const action=(key,fn,at=controls)=>{const b=el('button',t(key));b.type='button';b.onclick=fn;at.append(b);return b;};
  function userWords(k){notice.textContent=t(k);}
  const mode=()=>modeBox.value||'odyssey';
  const difficulty=()=>diff.value||'normal';
  const activeChannel=()=>frame?.before.channel??audio.channel;
  const playfield=mountPlayfield({by,scope,remember:()=>save.checked,reading:()=>document.body.classList.contains('reading-info'),cue:(n,frequency)=>audition([n],frequency),settings:()=>({mode:mode(),difficulty:difficulty(),level:level.value.trim(),channel:activeChannel(),seed:getSeeds()[1]}),
    reward:received=>{
      if(!received?.shape)return;
      layers=[...layers.slice(-11),{...received,id:'tile-'+Date.now()+'-'+layers.length}];
      store(local+'mosaic',layers);artKey='';
    },onPilot:()=>setMode('autopilot'),showMosaic:()=>setMode('creation')});
  const updatedRecords=()=>{by('py-records').textContent=scene==='player'||scene==='autopilot'?`${t('human')} ${scores.human} · ${t('pilot')} ${scores.pilot}`:'';};
  function feedback(result,role) {
    if(role==='human')streak=result.ok?Math.min(5,streak+1):Math.max(1,streak-1);
    if(result.ok){scores[role]++;store(scoresKey,scores);updatedRecords();}
    notice.textContent=`${t(result.ok?'solved':'retry')} · ${Math.round(result.accuracy*100)}%`;
  }
  function time() {
    const clock=audio.context;
    if(!clock)return -1;
    const stamp=clock.getOutputTimestamp?.();
    const elapsed=(performance.now()-(stamp?.performanceTime??0))/1000;
    const estimate=(stamp?.contextTime??0)+elapsed;
    if(stamp?.performanceTime>0&&elapsed>=-.08&&elapsed<.5&&Math.abs(clock.currentTime-estimate)<.75)return Math.min(clock.currentTime,estimate);
    return Math.max(0,clock.currentTime-(clock.outputLatency||clock.baseLatency||0));
  }
  function buttonNotes(values,fn,selectedValues=[]) {
    const row=el('div');row.className=values.length===12?'py-notes py-circle':'py-notes';inputs.append(row);
    for(const n of values) {
      const b=action(names[n],()=>fn(n,b),row);
      b.setAttribute('aria-pressed',String(selectedValues.includes(n)));
      if(values.length===12){const angle=n*Math.PI/6; b.style.setProperty('--x',50+39*Math.sin(angle)+'%');b.style.setProperty('--y',50-39*Math.cos(angle)+'%');}
    }
  }
  function audition(values,frequency) {
    const ctx=audio.context;
    if(!ctx||ctx.state!=='running')return;
    values.forEach((n,i)=>{
      const start=ctx.currentTime+.03+(mode()==='memory'?i*.28:0);
      const osc=ctx.createOscillator(), gain=ctx.createGain();
      osc.frequency.value=Number.isFinite(frequency)?frequency:440*2**((n+60-69)/12);
      gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(audio.muted?.001:.045*audio.volume+.001,start+.035);
      gain.gain.exponentialRampToValueAtTime(.001,start+.23);
      osc.connect(gain);gain.connect(ctx.destination);osc.start(start);osc.stop(start+.24);
    });
  }
  function refreshLevel() {by('py-level-label').hidden=scene!=='player'||mode()!=='infinity';}
  function init(page=0) {
    if(!frame||!model||!audio.playing){userWords('wait');return;}
    notice.textContent='';
    let target=frame, source=model, offset=0;
    if(mode()==='rhythm'&&difficulty()!=='relax') {
      const now=time();
      target=audio.produced.find(f=>f.generation===audio.generation&&f.end>now&&
        artModel(f).beats.filter(b=>f.start+b.time>=now+1.25).length>=4);
      if(!target){userWords('rhythmWait');phase='armed';return;}
      source=artModel(target);
      offset=source.beats.findIndex(b=>target.start+b.time>=now+1.25);
    }
    try {
      if(mode()==='infinity'){
        if(page===0){originModel=source;infinitySeed=getSeeds()[1]^++asked;}
        source=originModel;
      }
      round=makePuzzle(source,{mode:mode(),seed:mode()==='infinity'?infinitySeed:getSeeds()[1],difficulty:difficulty(),level:level.value.trim(),page,streak,offset:mode()==='rhythm'||mode()==='infinity'?offset:++asked});
    }catch{userWords('invalid');return;}
    answer=[];phase=mode()==='memory'?'reveal':'playing';
    round.origin=target.start;round.generation=target.generation;
    renderRound();
  }
  function submit() {
    if(phase==='won'||phase==='reveal'||!round)return;
    const result=grade(round,answer);
    feedback(result,'human');
    if(round.public.mode==='rhythm')phase='done';
    if(result.ok){phase='won';if(layer&&layers.length<6)layers.push({...layer,id:`reward-${Date.now()}-${layers.length}`});}
    if(phase==='won'||phase==='done')renderRound();
  }
  function renderRound() {
    controls.replaceChildren();inputs.replaceChildren();refreshLevel();
    action('challenge',()=>init());
    if(!round){task.textContent=t(frame?'observe':'wait');return;}
    const p=round.public;
    if(p.mode==='harmony'||p.mode==='memory'){
      const harmony=p.mode==='harmony';
      task.textContent=t(harmony?'reconstruct':'remember');
      if(harmony||phase==='reveal'){
        const clue=harmony?p.pitches:p.sequence;
        inputs.append(el('p',clue.map(n=>names[n]).join(' · ')));
        if(harmony){const timing=el('small',t('landmarks')+' · +'+p.at.toFixed(2)+' s');const sketch=el('div');sketch.innerHTML=diagram(clue);inputs.append(timing,sketch);}
        action('listen',()=>audition(clue),inputs);
      }
      if(phase==='won')return;
      if(phase==='reveal'){action('hide',()=>{phase='playing';renderRound();inputs.querySelector('button')?.focus();},inputs);return;}
      const status=el('p',answer.map(n=>names[n]).join(' · '));status.setAttribute('aria-live','polite');
      buttonNotes([...Array(12).keys()],(n,b)=>{
        if(harmony){
          answer=answer.includes(n)?answer.filter(x=>x!==n):[...answer,n];
          b.setAttribute('aria-pressed',String(answer.includes(n)));
        }else if(answer.length<p.sequence.length)answer.push(n);
        status.textContent=answer.map(n=>names[n]).join(' · ');
      },harmony?answer:[]);
      inputs.append(status);action('clear',()=>{answer=[];renderRound();inputs.querySelector('button')?.focus();},inputs);
      action('submit',submit,inputs);
    }else if(p.mode==='rhythm'){
      task.textContent=t(difficulty()==='relax'?'practice':'nextRhythm');
      if(phase==='done'||phase==='won')return;
      const b=action('tap',tap,inputs);b.classList.add('py-beat');b.id='py-tap';
      if(difficulty()!=='relax'){
        const label=el('label',t('calibration')+' '), knob=el('input');knob.type='number';knob.min=-400;knob.max=400;knob.step=10;knob.value=calibration;
        knob.onchange=()=>{calibration=Math.max(-400,Math.min(400,Number(knob.value)||0));knob.value=calibration;store(local+'calibration',calibration);};
        label.append(knob);inputs.append(label);
      }
    }else if(p.mode==='quiz'){
      task.textContent=`${t('quizRule')} ${names[p.root]} + ${p.shift}`;
      if(phase!=='won')buttonNotes(p.choices,n=>{answer=[n];submit();});
    }else{
      task.textContent=`${t('segment')} ${p.page+1}/${p.pages} · A=${p.start[0]}, B=${p.start[1]}. ${t('rules')}`;
      const steps=el('ol');steps.className='py-steps';
      for(const {op,k,voice,checkpoint} of p.steps)steps.append(el('li',`${op} ${op==='S'?'':(voice===0?'A':'B')+' · '+k}${checkpoint?' ◆':''}`));
      inputs.append(steps);
      if(phase==='won') {
        action(p.page+1<p.pages?'advance':'nextLevel',()=>{
          if(p.page+1<p.pages)init(p.page+1);
          else{level.value=(levelOf(p.level)+1n).toString();init();}
        },inputs);return;
      }
      const label=el('label',t('entry')+' '), field=el('input');
      field.type='text';field.maxLength=384;label.append(field);inputs.append(label);
      const enter=()=>{const v=field.value.trim();if(!/^(?:[0-9]|1[01])(?:[ ,]+(?:[0-9]|1[01]))*$/.test(v)){userWords('invalid');return;}answer=v.split(/[ ,]+/).map(Number);submit();};
      action('submit',enter,inputs);field.onkeydown=e=>{if(e.key==='Enter')enter();};
    }
  }
  function tap() {
    if(document.body.classList.contains('reading-info')||!round||phase!=='playing'||round.public.mode!=='rhythm'||!audio.playing)return;
    const elapsed=difficulty()==='relax'?round.public.beats[answer.length]:time()-round.origin-calibration/1000;
    if(elapsed<round.public.beats[0]-.65)return;
    answer.push(elapsed);
    if(answer.length>=round.public.beats.length)submit();
  }
  function renderCreation(){
    controls.replaceChildren();inputs.replaceChildren();task.textContent=t('snapshot');
    action('capture',()=>{if(layer&&layers.length<6){layers.push({...layer,id:`layer-${Date.now()}-${layers.length}`});selected='';renderCreation();}});
    action('rotate',()=>{if(layers.length){layers.at(-1).rotation=(layers.at(-1).rotation+1)%12;artKey='';}});
    action('clear',()=>{layers=[];selected='';renderCreation();});
    action('stash',()=>{
      if(!layers.length)return;
      if(gallery.length>=24){userWords('collectionLimit');return;}
      const key=Date.now().toString(36);
      const updated=[...gallery,{key,layers:structuredClone(layers)}];
      if(store(galleryKey,updated)){gallery=updated;selected=key;renderCreation();userWords('saved');}
      else userWords('saveFailed');
    });
    for(const ext of ['SVG','PNG','JSON'])action(ext,()=>exportArt(ext),inputs);
    action('shareArt',()=>exportArt('PNG',true),inputs);
    const select=el('select');select.setAttribute('aria-label',t('gallery'));
    select.append(new Option(`${t('made')} · ${gallery.length}`,''),
      ...gallery.map(item=>new Option(item.key,item.key,false,item.key===selected)));
    select.onchange=()=>{selected=select.value;layers=structuredClone(gallery.find(item=>item.key===selected)?.layers??[]);artKey='';};
    inputs.append(select);
    action('delete',()=>{if(selected&&store(galleryKey,gallery.filter(item=>item.key!==selected))){gallery=load(galleryKey,[]);selected='';layers=[];renderCreation();}},inputs);
    artKey='';
  }
  function download(blob,extension) {
    const url=URL.createObjectURL(blob), a=el('a');a.href=url;a.download='seismoradio-pythagoras.'+extension;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  function exportArt(ext,sharing=false) {
    const current=layers.length?layers:layer?[layer]:[];
    if(!current.length){userWords('wait');return;}
    if(ext==='JSON'){download(new Blob([JSON.stringify({format:'pythagoras art v1',layers:current},null,2)],{type:'application/json'}),'json');return;}
    const svg=new Blob([image(current,[],true,current.length>1)],{type:'image/svg+xml'});
    if(ext==='SVG'){download(svg,'svg');return;}
    const url=URL.createObjectURL(svg), source=new Image();
    source.onload=()=>{const copy=el('canvas');copy.width=900;copy.height=508;copy.getContext('2d').drawImage(source,0,0);copy.toBlob(async blob=>{if(!blob)return;const file=new File([blob],'seismoradio-pythagoras.png',{type:'image/png'});if(sharing&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return;}catch(error){if(error.name==='AbortError')return;}}download(blob,'png');});URL.revokeObjectURL(url);};
    source.onerror=()=>{URL.revokeObjectURL(url);userWords('invalid');};source.src=url;
  }
  function checkpoint(f) {
    const tag=f.generation+':'+f.phrase.index;
    if(!save.checked||lastSaved===tag)return;
    lastSaved=tag;
    if(!store(saveKey,{seeds:getSeeds(),before:f.before,algorithm:f.algorithm,source:getSource(),difficulty:difficulty(),level:level.value,mode:mode()}))userWords('saveFailed');
    syncSave();
  }
  let revision=0;
  function draw() {
    if(document.hidden||scene==='radio')return;
    const now=time();
    const audible=audio.playing&&audio.produced.find(f=>f.start<=now&&f.end>now&&f.generation===audio.generation);
    if(audible&&(audible!==frame||revision!==(audible.revision||0))){
      if(audible===frame)models.delete(audible);
      revision=audible.revision||0;
      frame=audible;model=artModel(frame);const family=atlasChannels[frame.phrase.genre]?.legacy??activeChannel();
      layer={shape:structure(model,family,getSeeds()[1]),rotation:0,id:frame.generation+':'+model.index,
        score:{algorithm:frame.algorithm,index:model.index,sources:model.sources,meter:model.meter,tonic:model.tonic,scoreSeed:getSeeds()[0],artSeed:getSeeds()[1],source:getSource()}};
      checkpoint(frame);
    }
    if(scene==='player'&&newModes.includes(mode()))playfield.tick(audible||null,audible?model:null,now,layer);
    if(!layer)return;
    const delta=now-frame.start;
    const live=audio.playing&&audible&&!reduce.checked&&quality.value!=='low';
    const playingNotes=live?model.notes.filter(n=>n.time<=delta&&n.time+n.duration>delta):[];
    const active=[...new Set(playingNotes.filter(n=>n.instrument!=='drums').map(n=>pitch(n.pitch)))];
    const stack=scene==='creation'&&layers.length?layers:[layer];
    const key=stack.map(l=>l.id+'/'+l.rotation).join(',')+'|'+active.join(',')+'|'+quality.value;
    const holiday=String(audio.gaiaChoice?.()?.id||'').startsWith('gaia-christmas-')&&String(frame.phrase.gaia||'').startsWith('gaia-christmas-')&&['world','autopilot'].includes(scene)
    if(holiday){
      const fingerprint=parseInt(frame.inputs?.[0]?.sha256?.slice(0,8)||'0',16)
      const seed=(audio.initialSeed^fingerprint)>>>0
      tree(canvas,frame,audible?now:frame.start,seed,reduce.checked,quality.value==='low')
      artKey='christmas'
      heading.textContent='GAIA CHRISTMAS ∞'
      caption.textContent=document.documentElement.lang==='el'?'Η Γη φωτίζει τα Χριστούγεννα':'The Earth Lights Up Christmas'
    }else if(key!==artKey) {
      canvas.innerHTML=image(stack,active,quality.value!=='low',scene==='creation'&&stack.length>1);artKey=key;
      const family=stack.at(-1).shape.family;heading.textContent=palettes[family][document.documentElement.lang==='en'?4:3];
      caption.textContent=`${atlasChannels[activeChannel()]?.[document.documentElement.lang]??word(family)} · ${model.meter.join('+')}`;
    }
    if(scene==='player'&&phase==='armed')init();
    if(scene==='player'&&round?.public.mode==='rhythm'&&difficulty()!=='relax'&&phase==='playing') {
      if(document.body.classList.contains('reading-info')){round=null;phase='';renderRound();userWords('missed');return;}
      const p=round.public, at=now-round.origin;
      if(round.generation!==audio.generation||!audio.playing){round=null;phase='';renderRound();userWords('missed');return;}
      const pulse=by('py-tap');
      if(pulse){
        const beat=p.beats.findIndex(b=>Math.abs(b-at)<p.tolerance);
        const hit=beat>=0, next=p.beats.findIndex(b=>b>=at);
        pulse.textContent=t(hit?'hit':'tap')+' · '+((hit?beat:next)>=0?(hit?beat:next)+1:p.beats.length)+'/'+p.beats.length;
        pulse.dataset.beat=hit?String(beat):'';pulse.setAttribute('aria-pressed',String(hit));
      }
      if(at>p.beats.at(-1)+.5)submit();
    }
    if(scene==='autopilot'&&audible&&layer.id!==lastAuto){
      lastAuto=layer.id;
      const p=makePuzzle(model,{mode:'infinity',seed:getSeeds()[1],level:'2'});
      const result=grade(p,p.answer);
      task.textContent=`${t('auto')} · ${p.public.steps.length} → [${p.answer.join(', ')}]`;
      feedback(result,'pilot');
    }
  }
  function syncSave(){const exists=Boolean(load(saveKey,null));by('continue-odyssey').disabled=!exists;by('erase-odyssey').disabled=!exists;}
  by('new-odyssey').onclick=()=>{playfield.erase();resetRound();restart();};
  by('continue-odyssey').onclick=()=>{
    const row=load(saveKey,null);
    if(!row)return;
    resetRound();modeBox.value=row.mode??'odyssey';diff.value=row.difficulty??'normal';level.value=row.level??'1';
    refresh();playfield.restore();restart(row);
  };
  by('erase-odyssey').onclick=()=>{try{localStorage.removeItem(saveKey);playfield.erase();save.checked=false;syncSave();}catch{userWords('saveFailed');}};
  save.onchange=()=>{if(save.checked&&frame){lastSaved='';checkpoint(frame);playfield.checkpoint();}};
  const resetRound=()=>{playfield.configure();round=null;phase='';frame=null;layer=null;model=null;lastSaved='';renderRound();};
  function refresh() {
    notice.textContent='';controls.replaceChildren();inputs.replaceChildren();refreshLevel();
    by('py-mode-label').hidden=scene!=='player';by('py-difficulty-label').hidden=scene!=='player';
    const inGame=scene==='player', newGame=inGame&&newModes.includes(mode()), legacyGame=inGame&&!newGame;
    by('sea-window').classList.toggle('a1-play',inGame);
    by('sea-window').classList.toggle('a1-legacy-mode',legacyGame);
    playfield.activate(newGame);
    (newGame?by('a1-setup'):legacyGame?by('a1-legacy'):by('py-workbench')).prepend(by('py-fields'));
    (legacyGame?by('a1-legacy'):by('py-workbench')).append(by('py-challenge-controls'));
    by('a1-legacy').hidden=!legacyGame;
    if(legacyGame)renderRound();
    else if(scene==='creation')renderCreation();
    else task.textContent=t(scene==='autopilot'?'auto':layer?'observe':'wait');
    updatedRecords();syncSave();artKey='';
  }
  modeBox.onchange=()=>{playfield.configure();if(mode()==='infinity')diff.value='infinity';else if(difficulty()==='infinity')diff.value='normal';round=null;phase='';refresh();};
  diff.onchange=()=>{playfield.configure();if(difficulty()==='infinity')modeBox.value='infinity';else if(mode()==='infinity')modeBox.value='odyssey';round=null;phase='';refresh();};

  quality.onchange=()=>{artKey='';};
  document.addEventListener('keydown',e=>{
    if(scene==='player'&&mode()==='rhythm'&&e.code==='Space'&&!e.repeat&&!e.target.closest('button,input,select,a,textarea,summary')){
      e.preventDefault();tap();
    }
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&round?.public.mode==='rhythm'&&phase==='playing'){round=null;phase='';renderRound();userWords('missed');}
  });
  const api={
    show(next){scene=next;clearInterval(visualTimer);if(next==='radio'){playfield.activate(false);return;}refresh();draw();visualTimer=setInterval(draw,75);},
    translate(){options(modeBox,[...newModes,...legacy],mode(),t);options(diff,Object.keys(difficulties),difficulty(),t);refresh();playfield.translate();}
  };
  api.translate();
  return api;
}
