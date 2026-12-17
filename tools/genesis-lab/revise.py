from pathlib import Path
def edit(s,*pairs):
 p=Path('app/src/'+s);t=p.read_text()
 for a,b in pairs:
  assert a in t,a
  t=t.replace(a,b)
 p.write_text(t)
edit('harmonia/poesis.mjs',("import phones", "import {poems,dictionary} from '../genesis/stanzas.mjs'\nimport phones"),('phones[word]||lex[word]||fallback','phones[word]||lex[word]||dictionary[word]||fallback'),('hash(base+\'|\'+k)',"""hash(base+'|'+k+(['lyrics','theme'].includes(k)?rows.map((r,i)=>[r.windowStart,r.normal.transients,Math.abs(r.normal.energy-rows[(i+1)%rows.length].normal.energy)]).join(';'):''))"""),('1+(x.stress?.35:0)','1+(/^[οηή]$/.test(x.word)?.32:0)+(x.stress?.35:0)'),('const opening=pair(),middle=detail[family].map(x=>x[l])',"""const opening=pair(),choice=(streams.lyrics+Math.floor(pulse*11+energy*19+direction*7)+index)%3
 const freshPair=poems[family].slice(2*l,2*l+2)
 const middle=choice===0?detail[family].map(x=>x[l]):freshPair"""),("block('verse',[scene,arc[0],...opening.map(phrase)])","block('verse',choice===1?[arc[0],scene,...opening.map(phrase)]:[scene,arc[0],...opening.map(phrase)])"))
edit('harmonia/score.mjs',('const swing=jazz&&j%2?.28:0','const swing=jazz&&j%2?.28:modern&&j%2?.018*(streams.music%6):0'),('const length=last?b*1.65:b','const length=last?b*1.65:b'),('const off=last?', 'const off=last?'))
edit('gaia/score.mjs',('const rootIndex=section?.line>=0?section.line:index',"""const flip=((seed^trace)>>>0)
 const rootIndex=(section?.line>=0?section.line:index)+(flip%5)"""),('d.motif[(offset+(index>>2)%4)%8]','d.motif[(offset+(index>>2)%4+(flip>>>4)%8)%8]'),('const start=pos+bar*j/steps','const start=pos+bar*(j+(j%2)*((flip>>>9)%6)*.024)/steps'))
edit('genesis/ui.mjs',('max="4"','max="8"'),("t('Ενίσχυση','Boost')","t('Ενίσχυση 100%','Boost 100%')"),('af_heart:\'Kokoro',"""chiaki:'CHiAKi · DiffSinger 1.8 (β)',af_heart:'Kokoro"""),('Worker(new URL(isIris(sel.value)',"Worker(new URL(sel.value==='chiaki'?'chiaki.mjs':isIris(sel.value)"),("tempo.onchange=()=>{save('tempo',tempo.value);if(audio.engine==='harmonia'||audio.layer?.gaia)restart();else audio.queue=[]}", """tempo.onchange=()=>{save('tempo',tempo.value);audio.queue=[];audio.tick()}
 const strip=document.createElement('div')
 strip.style.cssText='display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0'
 strip.innerHTML='<button type="button" id="gRandom">↻ RANDOM</button><small role="status"></small>'
 const label=tempo.parentNode
 label.style.cssText='display:flex;align-items:center;flex:1;gap:8px;min-width:190px'
 tempo.style.cssText='min-width:90px;max-width:330px;flex:1'
 strip.prepend(label)
 document.querySelector('#play').closest('.transport').after(strip)
 const info=strip.querySelector('small'),random=strip.querySelector('button')
 const help=document.createElement('button');help.type='button';help.textContent=t('Βοήθεια','Help');strip.append(help)
 help.onclick=()=>{el.open=true;el.querySelector('details').open=true;el.scrollIntoView({block:'nearest'})}
 const credit=document.createElement('small');el.append(credit)
 function show(){credit.hidden=sel.value!=='chiaki'}
 credit.innerHTML='Vocal: CHiAKi (DiffSinger) 1.8 · Suzukaze Chiaki · 250 MiB · EL β · <a target="_blank" rel="noopener" href="'+new URL('voices/chiaki-1.8/terms.txt',import.meta.url)+'">'+t('Όροι','Terms')+'</a>'
 sel.addEventListener('change',show);show()
 random.onclick=async()=>{
  random.disabled=true;info.textContent=t('Νέα παρτιτούρα…','Composing…')
  try{
   const playing=audio.playing
   if(playing)audio.pause(.32)
   let seed=crypto.getRandomValues(new Uint32Array(1))[0]
   for(const r of audio.rows)seed=Math.imul(seed^parseInt(r.sha256.slice(0,8),16),16777619)>>>0
   if(seed===audio.initialSeed)seed=(seed+1)>>>0
   audio.resetOdyssey(seed);audio.hResume=null;audio.hScore=null
   if(playing)await audio.start()
   info.textContent='♪ '+seed.toString(36).toUpperCase()
  }catch(e){info.textContent=String(e)}finally{random.disabled=false}
 }
 el.querySelector('details p').append(' '+t('RANDOM δημιουργεί νέα παρτιτούρα στο ίδιο κανάλι. Η ταχύτητα αλλάζει από την επόμενη διαθέσιμη φράση. Η CHiAKi χρειάζεται ισχυρή συσκευή και προσεγγίζει τα ελληνικά με ισπανικά και αγγλικά φωνήματα.','RANDOM creates a new score on this channel. Tempo takes effect at the next available phrase. CHiAKi needs a powerful device and approximates Greek with Spanish and English phonemes.'))"""),('Η αλλαγή στο Harmonia ξαναρχίζει τη φράση','Η αλλαγή τραγουδιστή στη Harmonia ξαναρχίζει τη φράση'),('Harmonia restarts the phrase on changes','Harmonia restarts the phrase on singer changes'))
