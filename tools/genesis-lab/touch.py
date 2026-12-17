from pathlib import Path
p=Path('app/src/genesis/ui.mjs')
s=p.read_text().replace("const el=document.createElement('details')","""const el=document.createElement('details')
 audio.genesisTranslate=next=>{
  if(next===lang)return
  const keep=el.open,complete=$('Complete').checked
  playing.forEach(s=>s.stop());ctx?.close();el.remove();strip.remove()
  mountGenesis(audio,next)
  document.querySelector('#genesis').open=keep;document.querySelector('#gComplete').checked=complete
 }""")
s=s.replace("const show=", "const show=").replace("const credit=document.createElement('small')","""const auditions=document.createElement('select')
 auditions.id='gAudition';auditions.setAttribute('aria-label',t('Δοκιμή άλλης φωνής','Audition another singer'))
 auditions.style.maxWidth='100%'
 auditions.add(new Option(t('Δείγμα επιλεγμένης','Preview selection'),'*'))
 for(const o of sel.options)auditions.add(new Option(o.text,o.value))
 $('Preview').before(auditions)
 const credit=document.createElement('small')""").replace("credit.hidden=sel.value!=='chiaki'","credit.hidden=sel.value!=='chiaki'&&auditions.value!=='chiaki'").replace("sel.addEventListener('change',show);show()","sel.addEventListener('change',()=>{auditions.value='*';show()});auditions.onchange=show;show()")
s=s.replace("const text=t('Ο άνεμος", "const pick=auditions.value==='*'?sel.value:auditions.value\n   const text=t('Ο άνεμος").replace("new URL(sel.value==='chiaki'","new URL(pick==='chiaki'").replace("isIris(sel.value)","isIris(pick)").replace("cast([part],1,sel.value)","cast([part],1,pick)")
s=s.replace("const bank=audio.hRun","const bank=audio.hRun")
p.write_text(s)
p=Path('app/src/app.js');s=p.read_text().replace('document.documentElement.lang=lang;', 'document.documentElement.lang=lang;audio.genesisTranslate?.(lang);');p.write_text(s)
p=Path('app/src/harmonia/personal.mjs');s=p.read_text().replace('lines.length>64||','').replace('1–64 ·','1+ ·');p.write_text(s)
p=Path('app/src/harmonia/ui.mjs');s=p.read_text().replace('input.maxLength=4096;', 'input.maxLength=16384;').replace("a.hRestore=m=>{","a.hRestore=m=>{\n  const complete=document.getElementById('gComplete');if(complete)complete.checked=!!m.custom?.complete")
s=s.replace("document.getElementById('gComplete').checked","document.getElementById('gComplete')?.checked")
p.write_text(s)
p=Path('app/src/harmonia/score.mjs')
s=p.read_text().replace(' const unit=seconds/count',' const spanSeconds=custom?Math.max(seconds,count*2.9):seconds\n const unit=spanSeconds/count').replace('(_,i)=>seconds*(i/count','(_,i)=>spanSeconds*(i/count').replace('length:seconds/speed','length:spanSeconds/speed')
p.write_text(s)
p=Path('dev/text.py');s=p.read_text().replace('16,32,64','16,32,64,100');p.write_text(s)
