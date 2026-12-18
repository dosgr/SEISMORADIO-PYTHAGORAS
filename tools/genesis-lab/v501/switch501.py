from quick import *
import time
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=chrome,args=['--no-sandbox'])
 p=b.new_page(service_workers='block');p.set_default_timeout(30000);init(p)
 p.set_default_timeout(38000)
 p.evaluate("""()=>{document.querySelector('#genesis').open=true;const el=document.querySelector('#gVoice');el.value='f1';el.dispatchEvent(new Event('change'))}""")
 p.click('#stationButton');p.fill('#stationPanel input','classic');p.click('[data-station="classic:ambient"]')
 print('classic shortcut',p.input_value('#music-engine'),p.input_value('#channel'))
 p.click('#play');p.wait_for_function('a.produced.length')
 for eng,key in [('classic','ambient'),('atlas','gaia-song-rock'),('harmonia','gaia-christmas-songs'),('harmonia','ambient')]:
  try:
   if eng!='classic':
    p.evaluate('''([eng,key])=>{window.prev=a.generation;let el=document.querySelector('#music-engine');if(el.value!==eng){el.value=eng;el.dispatchEvent(new Event('change'))}el=document.querySelector('#channel');el.value=key;el.dispatchEvent(new Event('change'))}''',[eng,key])
    p.wait_for_function('a.generation>prev&&a.layer&&a.activeEngine===a.engine')
   p.evaluate('''()=>{window.g=a.generation;window.t=performance.now();document.querySelector('#aiToggle').click()}''')
   p.wait_for_function('a.aiGate!==null&&!!a.aiGate')
   p.evaluate('''()=>{window.meter=a.context.createAnalyser();a.aiGate.connect(meter)}''')
   p.wait_for_function('''()=>{const z=new Float32Array(512);meter.getFloatTimeDomainData(z);return z.some(x=>Math.abs(x)>.001)}''')
   print('signal',eng,key,p.evaluate('[(performance.now()-t)/1000,a.generation===g,a.gaiaProgress]'))
   p.evaluate("""()=>{for(const id of ['m1','duet','f2','choir','m2']){const el=document.querySelector('#gVoice');el.value=id;el.dispatchEvent(new Event('change'))}}""")
   p.click('#aiToggle');p.wait_for_timeout(300)
   print('after',p.evaluate('[a.playing,a.generation===g,!!a.aiGate,a.aiEnabled,a.gaiaProgress]'))
  except Exception as e:
   print('fail',eng,key,str(e)[:90],p.evaluate('[a.playing,a.generation,a.aiEnabled,a.gaiaProgress,a.hError,a.queue.length,a.queue.filter(x=>x.aiClip).length]'))
   if p.evaluate('a.aiEnabled'):p.click('#aiToggle')
 p.click('#gRandom');p.wait_for_timeout(2100);print('random',p.evaluate('[a.playing,a.generation,a.hId(),a.hError]'))
