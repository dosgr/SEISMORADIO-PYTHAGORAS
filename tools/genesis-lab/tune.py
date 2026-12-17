exec(open('dev/update.py').read().split('for file in')[0])
patch('genesis/ui.mjs',('el.remove();strip.remove()','el.remove();strip.remove();clearInterval(meterTimer)'),(' const help=document.createElement',""" const bpm=document.createElement('small');bpm.id='gBpm';bpm.style.fontVariantNumeric='tabular-nums'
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
 const help=document.createElement"""),('Η ταχύτητα αλλάζει','Στο +8 η ταχύτητα διπλασιάζεται. Η ταχύτητα αλλάζει'),('Tempo takes effect','+8 doubles the score tempo. Tempo takes effect'))
patch('harmonia/live.mjs',('    f.raw??=f.notes.filter(n=>![\'environment\',\'reflection\'].includes(n.role))',"""    if(!f.raw)Object.defineProperty(f,'raw',{value:f.notes.filter(n=>!['environment','reflection'].includes(n.role)).map(n=>({...n,velocity:Math.round(n.velocity/(f.program==='original'?1:.55+.45*({wind:.88,sleep:.64,focus:.78,meditation:.76}[f.program]||1)))}))})"""),('  score.loading=voices',"""  const since=performance.now()
  let release
  score.buffered=new Promise(resolve=>release=resolve)
  score.loading=voices"""),('score.progress=info','''score.progress=info
   const elapsed=(performance.now()-since)/1000
   const window=score.length/(score.meta.speed===2?1:1.5)
   const delay=elapsed/info.done
   if(info.ready||!heavy&&!o.waitVoice&&!score.seek&&info.done>=3&&delay*info.n*1.6<window)release()'''),('score.complete=true','score.complete=true;release()'),('if((heavy||o.waitVoice)&&s.vocal)','if(s.vocal)'),('await s.loading','await s.buffered'),('  if(o.continuous&&!upcoming&&end-now<(active.vocal?((heavy||o.waitVoice)?285:145):35)','  if(o.continuous&&!upcoming&&active.complete&&end-now<(active.vocal?(heavy?active.length:Math.min(active.length*.9,185)):35)'),("if(!upcoming.bank||(heavy||o.waitVoice)&&upcoming.vocal&&!upcoming.complete)", "if(upcoming.error){fail(upcoming.error);return}\n   if(!upcoming.bank||upcoming.vocal&&!upcoming.complete)"),("if(f.line>=0&&!active.clips?.[f.line])row.phrase={...f,lyric:'',pendingVoice:true}", "if(f.line>=0&&!active.clips?.[f.line]){a.missingClips=(a.missingClips||0)+1;row.phrase={...f,lyric:'',pendingVoice:true}}"))
patch('genesis/time.mjs',('  for(const n of f.notes){','  for(const n of new Set([...f.notes,...(f.raw||[])])){'))
patch('harmonia/personal.mjs',("throw Error('⚠ '+w)", "throw Error((lang==='el'?'Δεν βρέθηκε προφορά για τη λέξη «':'No pronunciation found for “')+w+(lang==='el'?'». Δοκίμασε άλλη γραφή.':'”. Try a different spelling.'))"),("throw Error('1+ · ≤24 syllables / συλλαβές')","throw Error(lang==='el'?'Γράψε τουλάχιστον έναν στίχο. Κάθε αδιαίρετη φράση χρειάζεται 1 έως 24 συλλαβές.':'Enter at least one line. Each indivisible phrase needs 1 to 24 syllables.')"))
patch('genesis/tree.mjs',('const hue=151+(seed%23)+colour*14','const hue=143+(seed%23)+colour*14+s.chroma*1.8+(f.degreeCents?.[2]||0)/44'),('y=197+12','y=213+12'),('  c.restore()\n }\n const y=-217',"""  c.restore()
  if(i===1||i===7){
   c.save();c.translate(x+21,y+7);c.rotate(i===1?-.3:.3)
   c.beginPath();c.moveTo(0,0);c.lineTo(0,-48);c.arc(8,-48,8,Math.PI,2*Math.PI)
   c.lineWidth=6;c.strokeStyle='#fffbec';c.stroke();c.setLineDash([5,6]);c.strokeStyle='#dd2545';c.stroke();c.restore()
  }
 }
 const y=-217"""))
