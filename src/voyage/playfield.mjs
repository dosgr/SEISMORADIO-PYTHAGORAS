// SPDX-License-Identifier: AGPL-3.0-only
import {advance,geometryGrade,interactive,moveRoute,pitchNames,routeGrade,routePuzzle,solveRoute} from './challenges.mjs';
import {rankRequest} from './rank-client.mjs';

const copy={
  odyssey:['Οδύσσεια','Odyssey'],copy:['Αντέγραψε το σχήμα','Copy the Shape'],complete:['Συμπλήρωσε το σχήμα','Complete the Shape'],
  melody:['Ακολούθησε τη μελωδία','Follow the Melody'],infinity:['Διαδρομή ∞','Infinity Route'],
  nickname:['Όνομα ή ψευδώνυμο','Name or nickname'],guest:['Επισκέπτης','Guest'],human:['Άνθρωπος','Human'],agent:['AI Agent','AI Agent'],
  autopilot:['Αυτόματος πιλότος','Autopilot'],playerType:['Τύπος παίκτη','Player type'], tutorial:['Εκμάθηση','Tutorial'],start:['Έναρξη','Start'],
  choose:['Διάλεξε πώς θα παίξεις','Choose how to play'],solo:['Προσωπική Οδύσσεια','Personal Odyssey'],ranked:['Γύρος κατάταξης','Leaderboard run'],
  ready:['Παρατήρησε τα σημεία που συνδέονται.','Watch the points connect.'],
  arm:['Περίμενε την επόμενη μελωδική φράση.','Listen for the next melodic phrase.'],
  play:['Σύνδεσε τα σημεία με σύρσιμο ή διαδοχικά πατήματα.','Connect the points by dragging or tapping them in order.'],
  fill:['Ένωσε τις τονισμένες κορυφές στη σειρά του κύκλου. Πρόσθεσε μόνο τις γραμμές που λείπουν.','Link the marked vertices in circle order. Add only the missing edges.'],
  repeat:['Επανάλαβε τα σημεία με τη σειρά που άναψαν.','Repeat the points in the order they lit up.'],
  tutorialAction:['Ακολούθησε τα φωτεινά σημεία. Σύρε ή πάτησέ τα ένα ένα.','Follow the highlighted points. Drag or tap them one at a time.'],
  route:['Διάλεξε ένα βήμα ανά σειρά για να φτάσεις στο ζεύγος-στόχο.','Choose one move per row to reach the target pair.'],
  rankNotice:['Κοινό αρχειακό benchmark. Το ραδιόφωνο παίζει τη δική σου Οδύσσεια.','Shared archive benchmark. The radio plays your own Odyssey.'],
  archiveClips:['Η μελωδία κατάταξης παρουσιάζεται οπτικά.','The leaderboard melody is presented visually.'],
  see:['Φθόγγοι','Note names'],check:['Έλεγχος','Check'],reset:['Καθαρισμός','Clear'],undo:['Αναίρεση','Undo'],next:['Επόμενο','Next'],
  help:['Βοήθεια','Hint'],back:['Πίσω','Back'],resume:['Συνέχεια κατάταξης','Resume leaderboard run'],publish:['Δημοσίευσε την επίδοσή μου','Publish my score'],
  consent:['Το ψευδώνυμο και η επίδοση θα είναι δημόσια και θα περιλαμβάνονται στις λήψεις.','Your nickname and result will be public and included in downloads.'],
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
const point=n=>[47+35*Math.sin(n*Math.PI/6),47-35*Math.cos(n*Math.PI/6)];
const paired=points=>points.slice(1).map((n,i)=>[points[i],n]);
const practice={kind:'copy',tier:0,ordered:true,points:[0,4,8],times:[0,.35,.7]};

export function mountPlayfield({by,scope,settings,reward,onPilot,showMosaic}) {
  const panel=by('a1-field'), board=by('a1-board'), note=by('a1-task'), meta=by('a1-score'), actions=by('a1-actions');
  const keys=by('a1-points'), lines=by('a1-lines'), route=by('a1-route'), welcome=by('a1-welcome'), nameInput=by('a1-name');
  const t=k=>copy[k]?.[document.documentElement.lang==='en'?1:0]??k;
  const prefix='pythagoras.alpha1:'+scope+':';
  nameInput.value=read(prefix+'name','');
  nameInput.oninput=()=>save(prefix+'name',nameInput.value);
  let frameData=null, bound=null, puzzle=null, remote=false, remoteId='', provenance=null, auth=read(prefix+'rank',null), busy=false, deleted=false;
  let tier=0, timed=false, generation, round=0, earned=read(prefix+'personal',{score:0,tiles:0});
  let answer=[], stage='idle', started=0, pointer=null, lastDrag=-1, hint=false, demoIndex=-1, message='', avatar='human';
  let level='1', segment='0', roundRank=null, rankScore=null, tutorial=false, enabled=false, settingsKey='';
  function button(key,fn,at=actions) {
    const b=el('button',t(key));b.type='button';b.onclick=fn;at.append(b);return b;
  }
  function headline() {
    const s=rankScore??earned;
    const user=nameInput.value.trim()||t('guest');
    meta.textContent=stage==='idle'?t('choose'):`${user} · ${t('points')} ${s.score??0} · ${t(remote?'ranked':'tiles')} ${remote?(s.solved??0):earned.tiles}${remote?'':` · ${t('level')} ${puzzle?.level??(round+1)}`}`;
    note.textContent=message?t(message):'';
    if(puzzle?.kind==='melody'&&stage==='demo')meta.textContent+=` · ${demoIndex+1}/${puzzle.points.length}`;
  }
  function drawLines() {
    const shown=stage==='demo'?(puzzle?.points??[]).slice(0,demoIndex+1):[];
    const clue=puzzle?.visible??[];
    const edges=[
      ...clue.map(edge=>[edge,'given']),
      ...paired(shown).map(edge=>[edge,'guide']),
      ...(stage==='entry'&&hint&&puzzle?.kind!=='complete'?paired(puzzle.points??[]).map(edge=>[edge,'hint']):[]),
      ...(hint&&puzzle?.kind==='complete'&&puzzle.missing?puzzle.missing.map(edge=>[edge,'hint']):[]),
      ...(puzzle?.kind==='complete'?Array.from({length:Math.floor(answer.length/2)},(_,i)=>answer.slice(i*2,i*2+2)):paired(answer)).map(edge=>[edge,'chosen'])
    ];
    lines.replaceChildren(...edges.map(([edge,style])=>{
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
      const guided=stage==='entry'&&(tutorial||hint||puzzle?.tier<=1&&!remote&&puzzle?.kind!=='complete')&&puzzle?.points?.[answer.length]===n;
      key.classList.toggle('glow',active||guided);
      key.classList.toggle('marked',answer.includes(n));
      key.classList.toggle('candidate',puzzle?.kind==='complete'&&(puzzle.candidates??puzzle.points??[]).includes(n));
    }
  }
  for(const [n,pitch] of pitchNames.entries()){
    const b=el('button');b.type='button';b.dataset.point=n;b.dataset.pitch=pitch;
    const [x,y]=point(n);b.style.setProperty('--x',x/94*100+'%');b.style.setProperty('--y',y/94*100+'%');
    b.onclick=e=>{if(e.detail===0)choose(n);};
    keys.append(b);
  }
  function pointerPoint(e) {
    const active=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-point]');
    return active&&keys.contains(active)?Number(active.dataset.point):-1;
  }
  board.addEventListener('pointerdown',e=>{
    if(stage!=='entry'||e.button!==0||pointer!==null)return;
    const n=pointerPoint(e);if(n<0)return;
    pointer=e.pointerId;lastDrag=n;board.setPointerCapture?.(pointer);choose(n);
  });
  board.addEventListener('pointermove',e=>{
    if(e.pointerId!==pointer)return;
    const n=pointerPoint(e);if(n>=0&&n!==lastDrag){lastDrag=n;choose(n);}
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(event,e=>{if(e.pointerId===pointer){pointer=null;lastDrag=-1;}});

  async function rankedNext() {
    if(!auth||busy)return;
    busy=true;
    try{
      const data=await rankRequest('next',{token:auth.token});
      if(!enabled)return;
      remote=true;rankScore=data.progress;remoteId=data.id;provenance=data.provenance??null;
      if(data.finished){puzzle=null;stage='won';message='done';render();return;}
      puzzle={...data.puzzle,points:data.puzzle.demonstration??data.puzzle.points??[]};
      begin(false);
    }catch(error){if(error.message==='session_expired'){auth=null;save(prefix+'rank',null);stage='idle';render();}message='invalid';headline();}
    finally{busy=false;}
  }
  async function startRank() {
    if(busy)return;
    busy=true;remote=true;rankScore=null;stage='wait';message='rankNotice';render();
    try{
      const configuration=settings();
      const challenge=configuration.mode==='odyssey'?'mixed':configuration.mode;
      const identity=read(prefix+'identity',null);
      auth=await rankRequest('sessions',{method:'POST',body:{actor:'human',access:'visual',name:nameInput.value,identity:identity?.token,
        locale:document.documentElement.lang,channel:configuration.channel,challenge,difficulty:configuration.difficulty,level:configuration.level}});
      save(prefix+'rank',auth);save(prefix+'identity',{token:auth.identity});
      busy=false;await rankedNext();
    }catch{busy=false;remote=false;stage='idle';message='rate';render();}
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
    }catch{message='invalid';headline();}
    finally{busy=false;}
  }
  function localNext() {
    remote=false;rankScore=null;tutorial=false;bound=null;puzzle=null;answer=[];hint=false;message='noScore';stage='wait';render();
    if(frameData)dataTick(...frameData);
  }
  function newPractice() {
    tutorSeen(true);tutorial=true;remote=false;rankScore=null;bound=null;begin(false,{...practice});
  }
  function tutorSeen(set){if(set)save(prefix+'tutorialSeen',true);return read(prefix+'tutorialSeen',false);}
  function choose(n) {
    if(stage!=='entry'||!puzzle||puzzle.kind==='infinity')return;
    if(puzzle.kind==='complete'&&answer.length%2===1&&answer.at(-1)===n)return;
    const length=puzzle.kind==='complete'?(puzzle.required??puzzle.missing.length)*2:puzzle.points.length;
    if(answer.length>=length)return;
    answer.push(n);drawLines();
    if(tutorial&&answer.at(-1)!==practice.points[answer.length-1]){
      answer.pop();message='tutorialAction';headline();drawLines();return;
    }
    if(answer.length===length&&puzzle.kind!=='complete')submit();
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
        answer.push(move.id);if(answer.length===puzzle.rows.length)submit();else displayRoute();
      },moves);
      b.disabled=!value;
    }
    const detail=el('details'), summary=el('summary',t('routeHelp').split('. ')[0]);
    detail.append(summary,el('p',t('routeHelp')));route.append(detail);
  }
  function recordSuccess() {
    if(tutorial)return;
    if(!remote){earned={score:earned.score+5+tier*2,tiles:earned.tiles+1};save(prefix+'personal',earned);}
    if(bound?.layer)reward(bound.layer);
    if(remote&&frameData?.[3])reward(frameData[3]);
  }
  async function submit() {
    if(busy||stage!=='entry'||!puzzle)return;
    let ok;
    if(remote){
      busy=true;
      try{
        const result=await rankRequest('submit',{method:'POST',token:auth.token,body:{id:remoteId,answer}});
        if(!enabled||stage!=='entry')return;
        rankScore=result.progress;ok=result.ok;
      }catch{message='invalid';headline();return;}
      finally{busy=false;}
    } else ok=puzzle.kind==='infinity'?routeGrade(puzzle,answer):geometryGrade(puzzle,answer);
    if(ok){
      stage='won';message=tutorial?'tutorialDone':puzzle.kind==='infinity'?'finished':'correct';
      recordSuccess();
    }else if(remote){stage='won';message='wrongRank';}
    else{answer=[];message='wrong';}
    render();
  }
  function evidence() {
    const frame=bound?.frame;
    const bundle={format:'pythagoras-round-v1',local:!remote,puzzle,answer,
      ...(remote?{id:remoteId,provenance,progress:rankScore}:{frame:frame?{start:frame.start,before:frame.before,inputs:frame.inputs,phrase:frame.phrase}:null})};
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
    if(stage==='demo'){if(!timed&&!remote)button('play',entry);return;}
    if(stage==='entry'){
      if(!remote){
        button('undo',()=>{answer.pop();drawLines();displayRoute();});
        button('reset',()=>{answer=[];drawLines();displayRoute();});
        button('help',()=>{
          hint=!hint;
          if(puzzle.kind==='infinity'&&hint){
            const result=solveRoute(puzzle);
            if(result){answer=result.slice(0,-1);displayRoute();}
          }
          drawLines();
        });
      }
      if(puzzle.kind==='complete')button('check',submit);
      if(remote)button('reset',()=>{answer=[];drawLines();displayRoute();});
      return;
    }
    if(stage==='won'){
      if(puzzle)button('next',next);
      button('mosaic',showMosaic);
      if(!tutorial&&puzzle&&(remote||bound?.frame))button('proof',evidence);
      if(remote&&rankScore?.solved>0){
        button(roundRank&&!deleted?'remove':'publish',()=>publish(roundRank&&!deleted?'DELETE':'POST'));
        actions.append(el('small',t('consent')));
      }
      button('back',menu);
    }
  }
  function render() {
    panel.dataset.phase=stage;
    welcome.hidden=stage!=='idle';
    board.hidden=!['demo','entry','won'].includes(stage)||!puzzle||puzzle.kind==='infinity';
    panel.classList.toggle('a1-ranked',remote);
    by('a1-type').value=avatar;
    nameInput.placeholder=t('guest');
    keys.dataset.notes=String(by('a1-notes').checked);
    for(const key of keys.children){
      const n=Number(key.dataset.point);key.textContent=by('a1-notes').checked?key.dataset.pitch:String(n+1);
      key.setAttribute('aria-label',`${t('labelPoint')} ${n+1}${by('a1-notes').checked?' · '+key.dataset.pitch:''}`);
      key.disabled=stage!=='entry';
    }
    by('a1-label').textContent=puzzle?t(puzzle.kind):t('odyssey');
    by('a1-track').textContent=remote?t('rankNotice'):'';
    headline();drawLines();displayRoute();renderActions();
  }
  function entry() {
    stage='entry';message=tutorial?'tutorialAction':puzzle.kind==='melody'?'repeat':puzzle.kind==='complete'?'fill':puzzle.kind==='infinity'?'route':'play';
    render();
  }
  function begin(isTimed,chosen=puzzle) {
    puzzle=chosen;tier=puzzle.tier??3;answer=[];hint=false;demoIndex=-1;started=performance.now();timed=isTimed;
    if(puzzle.kind==='complete'||puzzle.kind==='infinity'){entry();return;}
    stage='demo';message=tutorial?'tutorialAction':'ready';render();
  }
  function menu() {stage='idle';message='';remote=false;rankScore=null;timed=false;tutorial=false;puzzle=null;answer=[];render();}
  by('a1-home').onclick=menu;
  by('a1-tutorial').onclick=()=>{if(!busy){menu();newPractice();}};
  by('a1-notes').onchange=render;
  by('a1-type').onchange=event=>{
    avatar=event.target.value;
    if(avatar==='autopilot'){onPilot();avatar='human';}
    if(avatar==='agent'){by('a1-agent').click();avatar='human';}
    render();
  };
  function dataTick(frame, model, time, layer) {
    frameData=[frame,model,time,layer];
    if(!enabled)return;
    if(stage==='wait'&&!remote&&frame&&model){
      const config=settings();
      const kind=config.mode==='odyssey'?advance[round%advance.length]:config.mode;
      if(config.difficulty==='infinity'||kind==='infinity'){
        if(!settingsKey){level=config.level;segment='0';settingsKey=config.level;}
        try {bound={frame,layer};begin(false,routePuzzle(model,{level,segment,seed:config.seed}));}
        catch{stage='idle';message='invalid';render();}
      } else {
        const isTimed=kind==='melody';
        const minimum=isTimed?Math.max(.05,time-frame.start+1.2):0;
        const chosen=interactive(model,{kind,difficulty:config.difficulty,round,seed:config.seed,minimum,channel:config.channel});
        if(!chosen||isTimed&&chosen.points.length<3){message='arm';headline();return;}
        bound={frame,layer};generation=frame.generation;
        begin(isTimed,chosen);
      }
    }
    if(stage==='demo'){
      let next,last;
      if(timed){
        if(!frame||frame.generation!==generation){stage='wait';message='arm';render();return;}
        const elapsed=time-bound.frame.start;
        next=puzzle.times.findLastIndex(t=>t<=elapsed);
        last=elapsed>puzzle.times.at(-1)+.45;
      }else{
        const timeElapsed=performance.now()-started;
        next=Math.min(puzzle.points.length-1,Math.floor(timeElapsed/420));
        last=timeElapsed>puzzle.points.length*420+350;
      }
      if(next!==demoIndex){
        demoIndex=next;drawLines();headline();
        const glow=keys.querySelector('.glow');
        if(glow&&!matchMedia('(prefers-reduced-motion: reduce)').matches)glow.animate?.([{opacity:.55},{opacity:1}],{duration:120});
      }
      if(last)entry();
    }
  }
  return {
    configure(){settingsKey='';menu();},
    activate(on){enabled=on;panel.hidden=!on;if(on)render();},
    tick:dataTick,translate:render
  };
}
