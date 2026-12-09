// SPDX-License-Identifier: AGPL-3.0-only
import {advance,linkKey,geometryGrade,interactive,moveRoute,pitchNames,routeGrade,routePuzzle,solveRoute} from './challenges.mjs';
import {atlasChannels} from '../orchestra/atlas-catalog.mjs';
import {rankRequest} from './rank-client.mjs';

const copy={
  odyssey:['Οδύσσεια','Odyssey'],copy:['Αντέγραψε το σχήμα','Copy the Shape'],complete:['Συμπλήρωσε το σχήμα','Complete the Shape'],
  melody:['Ακολούθησε τη μελωδία','Follow the Melody'],infinity:['Διαδρομή ∞','Infinity Route'],
  nickname:['Όνομα ή ψευδώνυμο','Name or nickname'],guest:['Επισκέπτης','Guest'],human:['Άνθρωπος','Human'],agent:['AI Agent','AI Agent'],
  autopilot:['Αυτόματος πιλότος','Autopilot'],playerType:['Τύπος παίκτη','Player type'], tutorial:['Εκμάθηση','Tutorial'],start:['Έναρξη','Start'],
  offlineRank:['Η δημόσια κατάταξη απαιτεί σύνδεση. Μπορείς να συνεχίσεις όταν επανέλθει.','The leaderboard requires a connection. You can resume when it returns.'],
  choose:['Διάλεξε πώς θα παίξεις','Choose how to play'],solo:['Προσωπική Οδύσσεια','Personal Odyssey'],ranked:['Γύρος κατάταξης','Leaderboard run'],
  ready:['Επίδειξη · Παρατήρησε το σχήμα και περίμενε.','Demonstration · Watch the shape and wait.'],
  listen:['Επίδειξη · Άκου και θυμήσου τη σειρά.','Demonstration · Listen and remember the order.'],
  first:['Η σειρά σου! Επίλεξε την πρώτη κορυφή.','Your turn! Choose the first point.'],
  second:['Επίλεξε τη δεύτερη κορυφή.','Choose the second point.'],
  existing:['Η γραμμή αυτή υπάρχει ήδη. Επίλεξε άλλη κορυφή.','That line already exists. Choose another point.'],
  outside:['Αυτή η κορυφή δεν συμμετέχει. Διάλεξε κορυφή με διακεκομμένο περίγραμμα.','That point is outside the shape. Choose a point with a dashed outline.'],
  same:['Επίλεξε διαφορετική δεύτερη κορυφή.','Choose a different second point.'],
  incomplete:['Συμπλήρωσε τις γραμμές που απομένουν και πάτησε Έλεγχος.','Add the remaining lines, then press Check.'],
  degreeGrid:['Η σειρά χρησιμοποιεί τις βαθμίδες του κουρδίσματος. Οι αποκλίσεις φαίνονται σε cents.','This sequence uses the tuning’s degrees. Each position shows its offset in cents.'],
  localArchive:['Το νέο κανάλι παίζεται στην Προσωπική Οδύσσεια. Για κατάταξη επίλεξε ένα από τα πέντε αρχικά κανάλια.','Play the new channel in Personal Odyssey. Select one of the original five channels to enter the shared ranking.'],
  microtonal:['Ακούς το πραγματικό κούρδισμα της παρτιτούρας. Η σειρά ελέγχεται στις 12 αριθμημένες θέσεις.','You hear the score’s actual tuning. Match the sequence using the 12 numbered positions.'],
  given:['Υπάρχουσες γραμμές','Existing lines'],selected:['Οι γραμμές σου','Your lines'],
  legend:['Οι πορτοκαλί γραμμές υπάρχουν ήδη. Ένωσε διαδοχικά τις διαθέσιμες κορυφές στη σειρά του κύκλου, προσθέτοντας μόνο τις γραμμές που λείπουν.','Orange lines are already there. Add only the missing lines to finish the shape.'],
  assisted:['Γύρος εξάσκησης με βοήθεια','Assisted practice round'],
  nextInfo:['Πάτησε Επόμενο για να συνεχίσεις.','Press Next to continue.'],
  activePoint:['Επιλεγμένη κορυφή','Selected point'],availablePoint:['Διαθέσιμη κορυφή','Available point'],
  otherPoint:['Κορυφή εκτός σχήματος','Point outside the shape'],
  arm:['Περίμενε την επόμενη μελωδική φράση.','Listen for the next melodic phrase.'],
  play:['Σύνδεσε τα σημεία με σύρσιμο ή διαδοχικά πατήματα.','Connect the points by dragging or tapping them in order.'],
  fill:['Ένωσε τις τονισμένες κορυφές στη σειρά του κύκλου. Πρόσθεσε μόνο τις γραμμές που λείπουν.','Link the marked vertices in circle order. Add only the missing edges.'],
  repeat:['Επανάλαβε τα σημεία με τη σειρά που άναψαν.','Repeat the points in the order they lit up.'],
  tutorialAction:['Ακολούθησε τα φωτεινά σημεία. Σύρε ή πάτησέ τα ένα ένα.','Follow the highlighted points. Drag or tap them one at a time.'],
  route:['Διάλεξε ένα βήμα ανά σειρά για να φτάσεις στο ζεύγος-στόχο.','Choose one move per row to reach the target pair.'],
  rankNotice:['Κοινό αρχειακό benchmark. Το ραδιόφωνο παίζει τη δική σου Οδύσσεια.','Shared archive benchmark. The radio plays your own Odyssey.'],
  archiveClips:['Η μελωδία κατάταξης παρουσιάζεται οπτικά.','The leaderboard melody is presented visually.'],
  see:['Φθόγγοι','Note names'],check:['Έλεγχος','Check'],reset:['Καθαρισμός','Clear'],undo:['Αναίρεση','Undo'],next:['Επόμενο','Next'],
  replay:['Ξαναδείξε τη σειρά','Replay the pattern'],move:['Κίνηση','Move'],edge:['Γραμμές','Edges'],review:['Έτοιμο για έλεγχο. Πάτησε Έλεγχος ή Αναίρεση.','Ready to check. Press Check or Undo.'],retryEdge:['Κάποια γραμμή δεν ταιριάζει. Δοκίμασε ξανά ή πάτησε Βοήθεια.','An edge did not match. Try again or press Hint.'],retryMove:['Πρώτο λάθος στη θέση','First mismatch at step'],
  help:['Βοήθεια','Hint'],back:['Πίσω','Back'],resume:['Συνέχεια κατάταξης','Resume leaderboard run'],publish:['Δημοσίευσε την επίδοσή μου','Publish my score'],
  consent:['Το ψευδώνυμο και η επίδοση θα είναι δημόσια και θα περιλαμβάνονται στις λήψεις.','Your nickname and result will be public and included in downloads.'],
  shareScore:['Κοινοποίηση επίδοσης','Share score'],
  scoreCopied:['Αντιγράφηκε ο δημόσιος σύνδεσμος.','Public result link copied.'],
  saved:['Δημοσιεύτηκε.','Published.'],remove:['Απόσυρση επίδοσης','Remove published result'],removed:['Αποσύρθηκε.','Removed.'],
  invalid:['Δεν ήταν δυνατή η ενέργεια. Έλεγξε τη σύνδεση και ξαναδοκίμασε.','Could not complete the action. Check your connection and try again.'],
  correct:['Σωστά! Προστέθηκε ψηφίδα.','Correct! A tile was added.'],wrong:['Δοκίμασε ξανά.','Try again.'],wrongRank:['Λάθος. Πάμε στον επόμενο γύρο.','Incorrect. Try the next round.'],
  done:['Ολοκληρώθηκε ο κοινός γύρος.','Shared run completed.'], mosaic:['Ψηφιδωτό','Mosaic'],points:['Πόντοι','Points'],level:['Επίπεδο','Level'],
  tiles:['Ψηφίδες','Tiles'],proof:['Απόδειξη γύρου','Round evidence'],tutorialDone:['Έτοιμος! Σύνδεσες τα πρώτα σου σημεία.','Ready! You connected your first points.'],
  noScore:['Ξεκίνα τη μουσική. Περιμένουμε την πρώτη φράση.','Start the music. Waiting for the first phrase.'],
  finished:['Λύθηκε το τμήμα.','Segment solved.'],labelPoint:['Σημείο','Point'],status:['Επίδοση','Result'],
  step:['Βήμα','Step'],segment:['Τμήμα','Segment'],target:['Στόχος','Target'],state:['Τώρα','Now'],
  routeHelp:['Πράξεις modulo m. +k προσθέτει στην A. ⇄ ανταλλάσσει A/B και προσθέτει k στη νέα B. Σ προσθέτει B+k στην A και x στην B. Αριθμός μετά το @ απαιτεί αυτή την προηγούμενη επιλογή.','All moves are modulo m. +k adds to A. ⇄ swaps A/B and adds k to the new B. Σ adds B+k to A and x to B. A number after @ requires that previous choice.'],
  rate:['Η κατάταξη είναι προσωρινά μη διαθέσιμη.','Leaderboard temporarily unavailable.']
};
const el=(tag,value='')=>Object.assign(document.createElement(tag),{textContent:value});
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
const save=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{}};
const ns='http://www.w3.org/2000/svg';
const point=n=>[47+38*Math.sin(n*Math.PI/6),47-38*Math.cos(n*Math.PI/6)];
const paired=points=>points.slice(1).map((n,i)=>[points[i],n]);
const practice={kind:'copy',tier:0,ordered:true,points:[0,4,8],times:[0,.35,.7]};

export function mountPlayfield({by,scope,settings,reward,onPilot,showMosaic,remember,cue,reading}) {
  const panel=by('a1-field'), board=by('a1-board'), note=by('a1-task'), meta=by('a1-score'), actions=by('a1-actions');
  const legend=by('a1-legend');
  const keys=by('a1-points'), lines=by('a1-lines'), route=by('a1-route'), welcome=by('a1-welcome'), nameInput=by('a1-name');
  const t=k=>copy[k]?.[document.documentElement.lang==='en'?1:0]??k;
  const prefix='pythagoras.1.0.1:'+scope+':';
  const gameKey=prefix+'odyssey-beta';
  nameInput.value=read(prefix+'name','');
  nameInput.oninput=()=>save(prefix+'name',nameInput.value);
  let frameData=null, bound=null, puzzle=null, remote=false, remoteId='', provenance=null, auth=read(prefix+'rank',null), busy=false, deleted=false;
  let tier=0, round=0, earned=read(prefix+'personal',{score:0,tiles:0});
  let answer=[], stage='idle', nextCue=0, pointer=null, lastDrag=-1, hint=false, demoIndex=-1, message='', avatar='human';
  let assisted=false, retryStep=0, level='1', segment='0', roundRank=null, rankScore=null, tutorial=false, enabled=false, settingsKey='';
  function button(key,fn,at=actions) {
    const b=el('button',t(key));b.type='button';b.dataset.action=key;b.onclick=fn;at.append(b);return b;
  }
  function headline() {
    const s=rankScore??earned;
    const user=nameInput.value.trim()||t('guest');
    meta.textContent=stage==='idle'?t('choose'):`${user} · ${t('points')} ${s.score??0} · ${t(remote?'ranked':'tiles')} ${remote?(s.solved??0):earned.tiles}${remote?'':` · ${t('level')} ${puzzle?.level??(round+1)}`}`;
    note.textContent=message?t(message):'';
    if(stage==='demo')meta.textContent+=` · ${Math.max(0,demoIndex+1)}/${puzzle.points.length}`;
    if(stage==='entry'&&puzzle?.kind!=='infinity'){
      const complete=puzzle.kind==='complete';
      meta.textContent+=` · ${t(complete?'edge':'move')} ${complete?Math.floor(answer.length/2):answer.length}/${complete?inputLength()/2:inputLength()}`;
    }
    if(assisted&&!remote&&!tutorial)meta.textContent+=` · ${t('assisted')}`;
    if(stage==='won'&&!tutorial)note.textContent+=` ${t('nextInfo')}`;
    if(stage==='entry'&&puzzle?.kind==='complete'){
      const check=actions.querySelector('[data-action=check]');
      if(check){
        const full=answer.length===inputLength();
        check.classList.toggle('primary-step',full);
        check.setAttribute('aria-describedby',full?'a1-task':'a1-score');
      }
    }
    if(message==='wrong'&&retryStep)note.textContent+=` ${t('retryMove')} ${retryStep}.`;
  }
  function checkpoint() {
    if(!remember()||remote||tutorial||stage==='idle')return;
    save(gameKey,{round,level,segment,stage,puzzle,answer,tier,settingsKey,message,retryStep,assisted});
  }
  function refreshAnswer() {
    headline();drawLines();displayRoute();checkpoint();
  }
  function inputLength() {
    return puzzle.kind==='complete'?(puzzle.required??puzzle.missing.length)*2:puzzle.points.length;
  }
  function drawLines() {
    const shown=stage==='demo'?(puzzle?.points??[]).slice(0,demoIndex+1):[];
    const clue=puzzle?.visible??[];
    const edges=[
      ...clue.map(edge=>[edge,'given']),
      ...paired(shown).map(edge=>[edge,'guide']),
      ...(stage==='entry'&&hint&&puzzle?.kind!=='complete'?paired(puzzle.points??[]).slice(puzzle.tier<=1?0:Math.max(0,answer.length-1),puzzle.tier<=1?undefined:Math.max(1,answer.length)).map(edge=>[edge,'hint']):[]),
      ...(hint&&puzzle?.kind==='complete'&&puzzle.missing?(puzzle.tier<=1?puzzle.missing:puzzle.missing.filter(edge=>!answer.some((n,i)=>i%2===0&&i<answer.length-1&&linkKey(n,answer[i+1])===linkKey(...edge))).slice(0,1)).map(edge=>[edge,'hint']):[]),
      ...(puzzle?.kind==='complete'?Array.from({length:Math.floor(answer.length/2)},(_,i)=>answer.slice(i*2,i*2+2)):paired(answer)).map(edge=>[edge,'chosen'])
    ];
    lines.replaceChildren(...(puzzle?.grid?[]:edges).map(([edge,style])=>{
      const [[x1,y1],[x2,y2]]=edge.map(point);
      const line=document.createElementNS(ns,'path');
      let path=`M ${x1} ${y1} L ${x2} ${y2}`;
      if(puzzle?.curve==='arc')path=`M ${x1} ${y1} Q ${(x1+x2+47)/3} ${(y1+y2+47)/3} ${x2} ${y2}`;
      if(puzzle?.curve==='meander')path=`M ${x1} ${y1} H ${(x1+x2)/2} V ${y2} H ${x2}`;
      line.setAttribute('d',path);line.setAttribute('class',style);
      return line;
    }));
    for(const key of keys.children) {
      const n=Number(key.dataset.point);
      const active=stage==='demo'&&shown.at(-1)===n;
      const guided=stage==='entry'&&(tutorial||hint)&&puzzle?.points?.[answer.length]===n;
      key.classList.toggle('glow',active||guided);
      key.classList.toggle('marked',answer.includes(n));
      const complete=puzzle?.kind==='complete';
      const participating=complete&&eligible(n);
      const pending=complete&&answer.length%2===1&&answer.at(-1)===n;
      key.classList.toggle('candidate',participating);
      key.classList.toggle('unused',complete&&!participating);
      key.classList.toggle('pending',pending);
      key.setAttribute('aria-pressed',String(complete?pending:answer.includes(n)));
      const status=complete?` · ${t(pending?'activePoint':participating?'availablePoint':'otherPoint')}`:'';
      key.setAttribute('aria-label',`${t('labelPoint')} ${n+1}${puzzle?.grid||by('a1-notes').checked?' · '+key.dataset.pitch:''}${status}`);
    }
  }
  let keyLayout='';
  function renderKeys(grid){
    const layout=grid?.join(',')??'12';
    if(keyLayout===layout)return;
    keyLayout=layout;
    keys.replaceChildren();
    for(const [n,name] of (grid??pitchNames).entries()){
      const button=el('button');button.type='button';button.dataset.point=n;
      button.dataset.pitch=grid?`${n+1} · ${Math.round(name)}¢`:name;
      const [x,y]=point(n);
      button.style.setProperty('--x',x/94*100+'%');button.style.setProperty('--y',y/94*100+'%');
      button.onclick=event=>{if(event.detail===0)choose(n);};
      keys.append(button);
    }
    board.classList.toggle('a1-tuned',Boolean(grid));
  }
  renderKeys(null);
  function pointAt(target) {
    const active=target?.closest('[data-point]');
    return active&&keys.contains(active)?Number(active.dataset.point):-1;
  }
  function clearDrag() {
    const previous=pointer;
    pointer=null;lastDrag=-1;
    if(previous!==null&&board.hasPointerCapture?.(previous))board.releasePointerCapture(previous);
  }
  board.addEventListener('pointerdown',e=>{
    if(reading()||stage!=='entry'||e.button!==0||pointer!==null)return;
    const n=pointAt(e.target);if(n<0)return;
    pointer=e.pointerId;lastDrag=n;
    try{board.setPointerCapture?.(pointer);}catch{/* Window-level release still handles taps. */}
    choose(n);
  });
  board.addEventListener('pointermove',e=>{
    if(e.pointerId!==pointer)return;
    const n=pointAt(document.elementFromPoint(e.clientX,e.clientY));
    if(n>=0&&n!==lastDrag){lastDrag=n;choose(n);}
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture'])
    window.addEventListener(event,e=>{if(e.pointerId===pointer)clearDrag();},true);
  window.addEventListener('blur',clearDrag);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearDrag();});

  async function rankedNext() {
    if(!auth||busy)return;
    busy=true;
    try{
      const data=await rankRequest('next',{token:auth.token});
      if(!enabled||reading())return;
      remote=true;rankScore=data.progress;remoteId=data.id;provenance=data.provenance??null;
      if(data.finished){puzzle=null;stage='won';message='done';render();return;}
      puzzle={...data.puzzle,points:data.puzzle.demonstration??data.puzzle.points??[]};
      begin();
    }catch(error){if(error.message==='session_expired'){auth=null;save(prefix+'rank',null);stage='idle';render();}message=error.message==='offline_ranking'?'offlineRank':'invalid';headline();}
    finally{busy=false;}
  }
  async function startRank() {
    if(busy)return;
    if(Object.hasOwn(atlasChannels,settings().channel)){message='localArchive';headline();return;}
    busy=true;remote=true;rankScore=null;stage='wait';message='rankNotice';render();
    try{
      const configuration=settings();
      const challenge=configuration.mode==='odyssey'?'mixed':configuration.mode;
      const identity=read(prefix+'identity',null);
      auth=await rankRequest('sessions',{method:'POST',body:{actor:avatar,access:'visual',name:nameInput.value,identity:identity?.token,
        locale:document.documentElement.lang,channel:configuration.channel,challenge,difficulty:configuration.difficulty,level:configuration.level}});
      save(prefix+'rank',auth);save(prefix+'identity',{token:auth.identity});
      busy=false;await rankedNext();
    }catch(error){busy=false;remote=false;stage='idle';message=error.message==='offline_ranking'?'offlineRank':'rate';render();}
  }
  async function publish(method='POST') {
    if(busy||!auth)return;
    busy=true;
    try{
      const published=await rankRequest('publish',{method,token:auth.token,...(method==='POST'?{body:{consent:true}}:{})});
      deleted=method==='DELETE';
      message=deleted?'removed':'saved';headline();
      if(published.row)roundRank=published.row;
      renderActions();
    }catch(error){message=error.message==='offline_ranking'?'offlineRank':'invalid';headline();}
    finally{busy=false;}
  }
  async function shareScore(){
    if(!roundRank||deleted||!/^[a-f0-9]{24}$/.test(roundRank.id))return;
    const url=new URL('../../leaderboard.html',import.meta.url);
    url.search=new URLSearchParams({lang:document.documentElement.lang,result:roundRank.id});
    url.hash='result';
    try{
      if(navigator.share){await navigator.share({title:'SEISMORADIO PYTHAGORAS ∞',url:url.href});return;}
      if(navigator.clipboard){
        await navigator.clipboard.writeText(url.href);
        message='scoreCopied';headline();return;
      }
    }catch(error){if(error.name==='AbortError')return;}
    const field=el('input');field.type='url';field.value=url.href;field.readOnly=true;
    field.setAttribute('aria-label',t('shareScore'));actions.append(field);field.focus();field.select();
  }
  function localNext() {
    clearDrag();remote=false;rankScore=null;tutorial=false;bound=null;puzzle=null;answer=[];hint=false;assisted=false;retryStep=0;message='noScore';stage='wait';render();
    if(frameData)dataTick(...frameData);
  }
  function newPractice() {
    tutorSeen(true);tutorial=true;remote=false;rankScore=null;bound=null;begin({...practice});
  }
  function tutorSeen(set){if(set)save(prefix+'tutorialSeen',true);return read(prefix+'tutorialSeen',false);}
  function eligible(n){return (puzzle.candidates??puzzle.points??[]).includes(n);}
  function choose(n) {
    if(reading()||stage!=='entry'||!puzzle||puzzle.kind==='infinity')return;
    if(puzzle.kind==='complete'){
      if(!eligible(n)){message='outside';headline();return;}
      if(answer.length%2===1){
        const a=answer.at(-1);
        if(a===n){message='same';headline();return;}
        const key=linkKey(a,n);
        const duplicate=puzzle.visible.some(edge=>linkKey(...edge)===key)||
          answer.some((v,i)=>i%2===0&&i<answer.length-1&&linkKey(v,answer[i+1])===key);
        if(duplicate){message='existing';headline();return;}
      }
    }
    const length=inputLength();
    if(answer.length>=length){message='review';headline();return;}
    answer.push(n);retryStep=0;message=entryMessage();
    if(tutorial&&answer.at(-1)!==practice.points[answer.length-1]){
      answer.pop();refreshAnswer();return;
    }
    if(answer.length===length&&puzzle.kind!=='complete')submit();
    else if(answer.length===length&&hint&&puzzle.tier===0&&!remote)submit();
    else{if(answer.length===length)message='review';refreshAnswer();}
  }
  function routeState() {
    let state={values:puzzle.initial,last:-1};
    for(let i=0;i<answer.length;i++)state=moveRoute(puzzle,state,puzzle.rows[i][answer[i]]);
    return state;
  }
  function displayRoute() {
    route.replaceChildren();
    if(puzzle?.kind!=='infinity'||stage!=='entry')return;
    const state=routeState(), index=answer.length;
    route.append(el('strong',`${t('segment')} ${BigInt(puzzle.segment)+1n}/${puzzle.segments} · ${t('step')} ${index}/${puzzle.rows.length}`),
      el('p',`${t('state')} [${state.values}] → ${t('target')} [${puzzle.target}] · mod ${puzzle.modulus}`));
    const moves=el('div');moves.className='a1-moves';route.append(moves);
    for(const move of puzzle.rows[index]??[]){
      const value=moveRoute(puzzle,state,move);
      const kind=move.op===0?'+'+move.k:move.op===1?'⇄ +'+move.k:'Σ '+move.k+'/'+move.x;
      const b=button(`${move.id+1}. ${kind}${move.gate===null?'':' @'+(move.gate+1)}`,()=>{
        answer.push(move.id);if(answer.length===puzzle.rows.length)submit();else refreshAnswer();
      },moves);
      b.disabled=!value;
    }
    const detail=el('details'), summary=el('summary',t('routeHelp').split('. ')[0]);
    detail.append(summary,el('p',t('routeHelp')));route.append(detail);
  }
  function recordSuccess() {
    if(tutorial)return;
    if(!remote){earned={score:earned.score+(assisted?0:5+tier*2),tiles:earned.tiles+1};save(prefix+'personal',earned);}
    if(bound?.layer)reward(bound.layer);
    if(remote&&frameData?.[3])reward(frameData[3]);
  }
  async function submit() {
    if(reading()||busy||stage!=='entry'||!puzzle)return;
    if(puzzle.kind==='complete'&&answer.length!==inputLength()){message='incomplete';headline();return;}
    let ok;
    if(remote){
      busy=true;
      try{
        const result=await rankRequest('submit',{method:'POST',token:auth.token,body:{id:remoteId,answer}});
        if(!enabled||stage!=='entry')return;
        rankScore=result.progress;ok=result.ok;
      }catch(error){message=error.message==='offline_ranking'?'offlineRank':'invalid';headline();return;}
      finally{busy=false;}
    } else ok=puzzle.kind==='infinity'?routeGrade(puzzle,answer):geometryGrade(puzzle,answer);
    if(ok){
      stage='won';message=tutorial?'tutorialDone':puzzle.kind==='infinity'?'finished':'correct';
      recordSuccess();
    }else if(remote){stage='won';message='wrongRank';}
    else{
      retryStep=puzzle.ordered?answer.findIndex((value,i)=>value!==puzzle.points[i])+1:0;
      answer=[];message=puzzle.kind==='complete'?'retryEdge':'wrong';
    }
    render();
  }
  function evidence() {
    const frame=bound?.frame;
    const bundle={format:'pythagoras-round-v1',local:!remote,puzzle,answer,
      ...(remote?{id:remoteId,provenance,progress:rankScore}:{frame:frame?{start:frame.start,algorithm:frame.algorithm,before:frame.before,inputs:frame.inputs,phrase:frame.phrase}:null})};
    const url=URL.createObjectURL(new Blob([JSON.stringify(bundle,null,2)],{type:'application/json'}));
    const anchor=el('a');anchor.href=url;anchor.download='pythagoras-round.json';anchor.click();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  function next() {
    if(remote){rankedNext();return;}
    if(puzzle?.kind==='infinity'){
      const proposed=BigInt(segment)+1n;
      if(proposed<BigInt(puzzle.segments))segment=proposed.toString();
      else{level=(BigInt(level)+1n).toString();segment='0';}
    }
    round++;localNext();
  }
  function renderActions() {
    actions.replaceChildren();
    if(stage==='idle'){
      button('start',localNext);
      if(!tutorSeen())button('tutorial',newPractice);
      if(auth)button('resume',rankedNext);
      button('ranked',startRank);
      return;
    }
    if(stage==='wait'){button('back',menu);return;}
    if(stage==='demo'){if(!remote&&puzzle.kind==='copy')button('play',entry);return;}
    if(stage==='entry'){
      if(!remote){
        button('undo',()=>{clearDrag();answer.pop();message=entryMessage();refreshAnswer();});
        button('reset',()=>{clearDrag();answer=[];message=entryMessage();refreshAnswer();});
        if(!tutorial&&puzzle.kind==='melody')button('replay',()=>begin(puzzle,true));
        button('help',()=>{
          hint=!hint;if(hint)assisted=true;
          if(puzzle.kind==='infinity'&&hint){
            const result=solveRoute(puzzle);
            if(result){answer=result.slice(0,-1);displayRoute();}
          }
          refreshAnswer();
        });
      }
      if(puzzle.kind==='complete')button('check',submit);
      if(remote)button('reset',()=>{clearDrag();answer=[];message=entryMessage();refreshAnswer();});
      return;
    }
    if(stage==='won'){
      if(puzzle)button('next',next);
      button('mosaic',showMosaic);
      if(!tutorial&&puzzle&&(remote||bound?.frame))button('proof',evidence);
      if(remote&&rankScore?.solved>0){
        button(roundRank&&!deleted?'remove':'publish',()=>publish(roundRank&&!deleted?'DELETE':'POST'));
        if(roundRank&&!deleted)button('shareScore',shareScore);
        actions.append(el('small',t('consent')));
      }
      button('back',menu);
    }
  }
  function render() {
    if(stage!=='entry')clearDrag();
    panel.dataset.phase=stage;
    panel.dataset.kind=puzzle?.kind??'';
    legend.hidden=puzzle?.kind!=='complete'||stage!=='entry';
    welcome.hidden=stage!=='idle';
    board.hidden=!['demo','entry','won'].includes(stage)||!puzzle||puzzle.kind==='infinity';
    panel.classList.toggle('a1-has-board',!board.hidden);
    panel.classList.toggle('a1-ranked',remote);
    by('a1-type').value=avatar;
    nameInput.placeholder=t('guest');
    renderKeys(puzzle?.grid);
    keys.dataset.notes=String(by('a1-notes').checked);
    for(const key of keys.children){
      const n=Number(key.dataset.point);key.textContent=puzzle?.grid||by('a1-notes').checked?key.dataset.pitch:String(n+1);
      key.setAttribute('aria-label',`${t('labelPoint')} ${n+1}${puzzle?.grid||by('a1-notes').checked?' · '+key.dataset.pitch:''}`);
      key.disabled=stage!=='entry';
    }
    by('a1-label').textContent=puzzle?t(puzzle.kind):t('odyssey');
    by('a1-track').textContent=remote?t('rankNotice'):puzzle?.grid?t('degreeGrid'):puzzle?.frequencies?t('microtonal'):
      Object.hasOwn(atlasChannels,settings().channel)?t('localArchive'):'';
    renderActions();refreshAnswer();
  }
  function entryMessage() {
    return tutorial?'tutorialAction':puzzle.kind==='melody'?'repeat':puzzle.kind==='complete'?(answer.length%2?'second':'first'):puzzle.kind==='infinity'?'route':'play';
  }
  function entry() {
    clearDrag();stage='entry';message=entryMessage();render();
  }
  function begin(chosen=puzzle,replay=false) {
    if(!replay)assisted=false;
    clearDrag();puzzle=chosen;tier=puzzle.tier??3;answer=[];retryStep=0;hint=false;demoIndex=-1;nextCue=performance.now();
    if(puzzle.kind==='complete'||puzzle.kind==='infinity'){entry();return;}
    stage='demo';message=tutorial?'tutorialAction':puzzle.kind==='melody'?'listen':'ready';render();
  }
  function menu() {clearDrag();stage='idle';message='';remote=false;rankScore=null;tutorial=false;puzzle=null;answer=[];render();}
  function restore() {
    const saved=read(gameKey,null);
    if(!saved)return;
    ({round,level,segment,stage,puzzle,answer,tier,settingsKey,message,retryStep,assisted}=saved);
    remote=false;tutorial=false;bound=null;
    if(stage==='demo')begin(puzzle,true);else render();
  }
  by('a1-home').onclick=menu;
  by('a1-tutorial').onclick=()=>{if(!busy){menu();newPractice();}};
  by('a1-notes').onchange=render;
  by('a1-type').onchange=event=>{
    avatar=event.target.value;
    render();
  };
  function dataTick(frame, model, time, layer) {
    frameData=[frame,model,time,layer];
    if(!enabled||reading())return;
    if(stage==='wait'&&!remote&&frame&&model){
      const config=settings();
      const kind=config.mode==='odyssey'?advance[round%advance.length]:config.mode;
      if(config.difficulty==='infinity'||kind==='infinity'){
        if(!settingsKey){level=config.level;segment='0';settingsKey=config.level;}
        try {bound={frame,layer};begin(routePuzzle(model,{level,segment,seed:config.seed}));}
        catch{stage='idle';message='invalid';render();}
      } else {
        const chosen=interactive(model,{kind,difficulty:config.difficulty,round,seed:config.seed,channel:config.channel});
        if(!chosen){message='arm';headline();return;}
        bound={frame,layer};begin(chosen);
      }
    }
    if(stage==='entry'&&!remote&&!tutorial&&!bound&&frame&&layer)bound={frame,layer};
    if(stage==='demo'&&performance.now()>=nextCue){
      if(demoIndex+1>=puzzle.points.length){entry();return;}
      demoIndex++;
      nextCue=performance.now()+360;
      if(puzzle.kind==='melody')cue(puzzle.points[demoIndex],puzzle.frequencies?.[demoIndex]);
      drawLines();headline();
      const glow=keys.querySelector('.glow');
      if(glow&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
        glow.animate?.([{opacity:.55},{opacity:1}],{duration:120});
    }
  }
  return {
    configure(){settingsKey='';round=0;menu();},
    checkpoint,restore,erase(){try{localStorage.removeItem(gameKey);}catch{}},
    activate(on){enabled=on;panel.hidden=!on;if(on)render();else clearDrag();},
    tick:dataTick,translate:render
  };
}
