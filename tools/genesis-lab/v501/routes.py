from quick import *
import json,time,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=chrome,args=['--no-sandbox'])
 p=b.new_page(service_workers='block');init(p)
 p.set_default_timeout(12000)
 req=[];p.on('request',lambda r:req.append(r.url) if r.url.endswith(('.onnx','.bin','.wasm')) else None)
 p.click('#play');p.wait_for_function('a.produced.length')
 for eng in sys.argv[1:]:
  if p.input_value('#music-engine')!=eng:
   p.select_option('#music-engine',eng)
   p.wait_for_function('e=>a.activeEngine===e&&!!a.layer',arg=eng)
  choices=p.evaluate('[...document.querySelector("#channel").options].filter(x=>!x.disabled&&!x.closest("optgroup")?.disabled).map(x=>x.value)')
  for i,key in enumerate(choices):
   t=time.monotonic()
   try:
    p.evaluate('''([key,i])=>{let el=document.querySelector('#orchestra-program');el.value=['original','wind','sleep','focus','meditation'][i%5];el.dispatchEvent(new Event('change'));window.prev=a.generation;el=document.querySelector('#channel');el.value=key;el.dispatchEvent(new Event('change'))}''',[key,i])
    p.wait_for_function('''()=>{if(a.generation<=prev||a.produced.at(-1)?.generation!==a.generation||a.context.currentTime<a.produced.at(-1).start+.045)return false;const z=new Float32Array(256);a.analyzer.getFloatTimeDomainData(z);return z.some(x=>Math.abs(x)>.0005)}''')
    print(eng,key,'PASS',round(time.monotonic()-t,3),len(req),flush=True)
   except Exception as e:print(eng,key,'FAIL',str(e)[:80],p.evaluate('[a.playing,a.hError,a.generation]'),flush=True)
