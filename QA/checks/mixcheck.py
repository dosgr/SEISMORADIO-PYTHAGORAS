from check import *
import json
with sync_playwright() as p:
 b=launch(p,'chromium');page=b.new_page()
 page.on('pageerror',lambda e: print('ERROR',e,flush=True))
 page.on('console',lambda m:print(m.text[:180],flush=True) if m.type in ('warning','error') else None)
 page.goto('http://127.0.0.1:8123/widgets/')
 page.evaluate("""async()=>{
 const {EarthAudio}=await import('/src/gaia/player.mjs'),{attach}=await import('/src/gaia/mixer.mjs')
 const {catalog}=await import('/src/gaia/catalog.mjs')
 const w=new Worker('/src/data-worker.js',{type:'module'})
 const rows=await new Promise(ok=>{w.onmessage=({data})=>{if(data.records?.length)ok(data.records)};w.postMessage({name:'begin',mode:'priority',archiveOnly:true,forceHistory:true,online:false,seed:140})})
 w.terminate()
 window.a=new EarthAudio(()=>{});a.enableAI=true;a.nativeSolo=true;a.initialSeed=12;a.setRows(rows)
 window.profile=catalog['gaia-grand'];window.mix=attach(a,()=>profile,()=>console.warn('failed mixer'))
 window.frames=[];a.reportAI=v=>window.progress=v
 const fn=a.onFrame;a.onFrame=f=>{fn(f);frames.push([f.start,f.phrase.section,f.phrase.lyric,f.clips?.length]);if(f.phrase.lyric)window.lyric=f.phrase.lyric}
 document.body.innerHTML='<button>go</button>'
 document.querySelector('button').onclick=()=>a.start('symphony')
}""")
 page.click('button')
 page.wait_for_function('window.lyric||window.progress?.error',timeout=120000)
 print(page.evaluate('({frames,progress,buses:Object.keys(mix.buses)})'),flush=True)
 print(page.evaluate("""async()=>{
 await new Promise(r=>setTimeout(r,6400))
 const src=a.context.createConstantSource();src.offset.value=.000001;src.start()
 for(const b of Object.values(mix.buses))src.connect(b)
 const out=[];for(const [id,b] of Object.entries(mix.buses)){const initial=b.gain.value
 b.gain.setTargetAtTime(0,a.context.currentTime,.01);await new Promise(r=>setTimeout(r,350))
 out.push([id,b.gain.value,...Object.entries(mix.buses).filter(([k])=>k!==id).map(([k,b])=>b.gain.value)])
 b.gain.value=initial}
 src.stop();src.disconnect();window.profile=null;await a.start('symphony');await new Promise(r=>setTimeout(r,1400))
 return {out,playing:a.playing,director:!!a.director,state:a.stateKey,layers:a.layers.size,bank:a.bank.size,retained:a.produced.filter(f=>f.clips).length}
 }"""),flush=True)
 b.close()
