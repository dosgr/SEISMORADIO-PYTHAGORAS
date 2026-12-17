from chrome import *
with chrome() as p:
 p.set_default_timeout(60000)
 p.route('**/src/app.js*',lambda r:r.fulfill(response=r.fetch(),body=Path('app/src/app.js').read_text()+'\nwindow.qaAudio=audio;'))
 p.route('**/genesis/articulation.mjs*',lambda r:r.fulfill(response=r.fetch(),body=Path('app/src/genesis/articulation.mjs').read_text().replace('return fitVoice(c,b,speed,{v,end,map})','const t=performance.now(),z=fitVoice(c,b,speed,{v,end,map});(self.voiceRows??=[]).push([v,original,z.duration,limit,performance.now()-t,qaAudio.generation]);return z')))
 p.goto(p.url.split('/widgets')[0]+'/?recordings=archive&engine=harmonia&channel=gaia-christmas-songs',wait_until='domcontentloaded')
 p.click('#genesis summary');p.select_option('#gVoice','duet')
 def setv(id,v):
  p.eval_on_selector(id,'(e,t)=>{e.value=t;e.dispatchEvent(new Event("input"))}',v)
 setv('#gVoiceTempo',-4);p.click('#play')
 def stat():
  return p.evaluate("""()=>{const a=qaAudio,x=new Float32Array(256);a.analyzer.getFloatTimeDomainData(x);return [a.activeEngine,a.generation,a.playing,a.hError,a.lateTicks||0,a.missingClips||0,a.outputTrim.gain.value,a.context.currentTime,Math.max(...x.map(Math.abs)),document.querySelector('#gTempo').value,document.querySelector('#gBpm').textContent]}""")
 for eng in ['harmonia','atlas','classic']:
  if eng!='harmonia':
   p.select_option('#music-engine',eng)
   p.select_option('#channel','gaia-christmas-songs' if eng=='atlas' else 'symphony')
   if not p.evaluate('qaAudio.playing'):p.click('#play')
  p.wait_for_function('eng=>qaAudio.activeEngine===eng&&qaAudio.playing&&qaAudio.produced.some(f=>f.generation===qaAudio.generation)',arg=eng)
  if eng!='classic':
   p.wait_for_function('self.voiceRows?.at(-1)?.at(-1)===qaAudio.generation')
   g=stat()[1]
   setv('#gVoiceTempo',4)
   p.wait_for_function('self.voiceRows.at(-1)[0]===4')
   assert stat()[1]==g
   print('changes',p.evaluate('voiceRows.splice(0)'),flush=True)
   setv('#gVoiceTempo',-4)
  for i,prog in enumerate(['original','focus','wind','sleep','meditation']):
   p.select_option('#orchestra-program',prog)
   p.click('#boost20');p.wait_for_timeout(850)
   a=stat();print(prog,a,flush=True)
   assert a[0]==eng and a[2] and not any(a[3:6]) and abs(a[6]-(1.2 if p.get_attribute('#boost20','aria-pressed')=='true' else 1))<.001 and a[9]==('4' if eng=='harmonia' else '2.5')
  setv('#gTempo',2.5)
