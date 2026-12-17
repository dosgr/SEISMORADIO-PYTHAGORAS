from chrome import *
os.environ['SITE']='tmp/sandbox'
with chrome() as p:
 p.set_default_timeout(45000)
 base=p.url.split('/widgets')[0]+'/acceptance/'
 p.on('response',lambda r:print('http',r.status,r.url.split('/')[-1][:80]) if r.status>=400 else None)
 p.route('**/src/app.js*',lambda r:r.fulfill(response=r.fetch(),body=Path('tmp/sandbox/acceptance/src/app.js').read_text()+'\nwindow.qaAudio=audio;'))
 for lang in ['','en/']:
  p.goto(base+lang+'?recordings=archive&engine=classic&channel=ambient',wait_until='domcontentloaded')
  p.wait_for_selector('#boost20')
  p.click('#genesis summary')
  assert p.input_value('#gTempo')=='4' and p.input_value('#gVoiceTempo')=='0' and p.get_attribute('#boost20','aria-pressed')=='true'
  print(lang,p.eval_on_selector('#gVoiceTempo','e=>e.parentNode.textContent'),flush=True)
  p.click('[data-mode=player]')
  p.wait_for_function('qaAudio.playing&&qaAudio.produced.some(f=>f.start<qaAudio.context.currentTime)')
  p.wait_for_timeout(1200)
  for k in ['harmony','memory','quiz','rhythm']:
   p.select_option('#py-mode',k)
   p.locator('#py-controls button').first.evaluate('b=>b.click()')
   p.wait_for_timeout(300)
   print(k,p.text_content('#py-task')[:80],p.locator('#py-inputs button').count(),flush=True)
  print('engine',p.evaluate('[qaAudio.context.state,qaAudio.activeEngine,qaAudio.generation,qaAudio.outputTrim.gain.value]'))
