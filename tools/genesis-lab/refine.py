exec(open('dev/update.py').read().split('for file in')[0])
patch('gaia/now.mjs',('const sections=',"import {get,isIris} from '../genesis/select.mjs'\nconst sections="),(" const size=(grand?audio.nativeSolo:p.language==='el')?'74 MB':'100 MB'", """ const v=get('singer'),greek=grand?audio.nativeSolo:p.language==='el'
 const size=v==='chiaki'?'274 MB':isIris(v)?(v==='choir'?'25 kB':v==='duet'?'13 kB':'7 kB'):greek&&(!v||/^h/.test(v))?'74 MB':'100 MB'"""),('Φωνή μη διαθέσιμη · παίζει η ορχήστρα.','Φωνή μη διαθέσιμη.'),('Voice unavailable · instrumental only.', 'Voice unavailable.'))
patch('harmonia/live.mjs',('  changeProgram();retime(active,speed(),index);if(upcoming)retime(upcoming,speed(),0)',"""  changeProgram()
  const rate=speed()
  // The second bar may still be entirely uncommitted. Do not cut a sung line.
  if(rate!==active.meta.speed&&index&&!active.vocal&&!document.hidden){
   const f=active.frames[index-1],row=a.produced.at(-1),at=f.plan[0].duration
   if(row?.phrase===f&&row.start+at>c.currentTime+1.16&&index<active.frames.length){
    const k=active.meta.speed/rate,delta=(f.duration-at)*(k-1)
    for(const n of new Set([...f.notes,...(f.raw||[])]))if(n.time>=at){n.time=at+(n.time-at)*k;n.duration*=k}
    for(const item of a.pending)if(item.time>=row.start+at)item.time=row.start+at+(item.time-row.start-at)*k
    f.plan[1].duration*=k;f.plan[1].bpm/=k
    row.end+=delta;f.duration+=delta;active.frames[index].offset+=delta
    row.revision=(row.revision||0)+1
   }
  }
  retime(active,rate,index);if(upcoming)retime(upcoming,rate,0)"""))
patch('audio.js',('f.end=this.next=f.start+f.phrase.duration;f.rate=rate;', 'f.end=this.next=f.start+f.phrase.duration;f.rate=rate;f.revision=(f.revision||0)+1;'))
patch('voyage/player.mjs',('  function draw() {','  let revision=0;\n  function draw() {'),('if(audible&&audible!==frame){','if(audible&&(audible!==frame||revision!==(audible.revision||0))){\n      revision=audible.revision||0;'))
patch('harmonia/ui.mjs',('f.plan[0].bpm.toFixed(1)', 'f.plan[elapsed-f.offset>=f.plan[0].duration?1:0].bpm.toFixed(1)'))
patch('app.js',("if(!classicRadio()&&infiniteChannel)prefs.channel=infiniteChannel;", "if(!classicRadio()&&infiniteChannel)prefs.channel=gaia?.base??infiniteChannel;"),('audio.initialSeed=sessionSeeds[0];audio.program=program;','audio.initialSeed=sessionSeeds[0];audio.program=program;\naudio.onScoreSeed=seed=>{sessionSeeds=[seed,(Math.imul(seed,2654435761)^sessionSeeds[1])>>>0]};'))
patch('genesis/ui.mjs',('audio.resetOdyssey(seed);audio.hResume','audio.onScoreSeed?.(seed);audio.resetOdyssey(seed);audio.hResume'))
