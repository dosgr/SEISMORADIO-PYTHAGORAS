from chrome import *
import psutil,sys
def usage():
 cpu=r=0
 for x in psutil.Process().children(recursive=True):
  try:
   u=x.cpu_times();cpu+=u.user+u.system;r+=x.memory_info().rss
  except psutil.Error:pass
 return cpu,round(r/1048576)
with chrome() as p:
 p.set_default_timeout(60000)
 p.route('**/src/app.js*',lambda r:r.fulfill(response=r.fetch(),body=Path('app/src/app.js').read_text()+'\nwindow.qaAudio=audio;'))
 p.goto(p.url.split('/widgets')[0]+'/?recordings=archive&engine=harmonia',wait_until='domcontentloaded')
 p.click('#genesis summary');p.select_option('#gVoice','f1')
 p.click('#play');p.wait_for_function('qaAudio.hScore&&qaAudio.produced.length')
 for eng in sys.argv[1:]:
  if p.input_value('#music-engine')!=eng:
   p.select_option('#music-engine',eng)
   p.wait_for_function('eng=>qaAudio.activeEngine===eng&&qaAudio.layer',arg=eng)
  opts=p.evaluate('''()=>[...document.querySelector("#channel").options].filter(x=>!x.disabled&&!x.closest("optgroup")?.disabled).map(x=>x.value)''')
  if eng=='classic':opts=opts[:5]
  for i,key in enumerate(opts):
   if not int(os.environ.get("LO","0"))<=i<int(os.environ.get("HI","127")):continue
   if not p.evaluate('qaAudio.playing'):p.click('#play')
   started=time.monotonic();cpu,_=usage()
   prog=['original','wind','sleep','focus','meditation'][i%5]
   p.select_option('#orchestra-program',prog)
   v=(i%25)/2-4
   p.eval_on_selector('#gTempo','(x,v)=>{x.value=v;x.dispatchEvent(new Event("input"))}',v)
   before=p.evaluate('qaAudio.generation')
   p.select_option('#channel',key)
   try:
    p.wait_for_function('g=>qaAudio.generation>g&&qaAudio.produced.at(-1)?.generation===qaAudio.generation',arg=before,timeout=65000)
    delay=round(time.monotonic()-started,3)
    p.click('[data-mode='+('world' if i%2 else 'autopilot')+']')
    if key.startswith('gaia-christmas-'):p.wait_for_selector('#py-art canvas',timeout=4000)
    p.wait_for_timeout(850)
    result=p.evaluate('''async()=>{const a=qaAudio,x=new Float32Array(256);let peak=0
     for(let k=0;k<8;k++){a.analyzer.getFloatTimeDomainData(x);peak=Math.max(peak,...x.map(v=>Math.abs(v)));await new Promise(r=>setTimeout(r,85))}
     const f=a.produced.findLast(f=>f.generation===a.generation&&f.start<=a.context.currentTime&&a.context.currentTime<f.end)
     return [a.activeEngine,f?.phrase.gaia||a.activeChannel,a.playing,a.hError,a.lateTicks||0,a.missingClips||0,peak,!!document.querySelector('#py-art canvas'),document.querySelector('#gBpm').textContent,a.layers.size,a.gaiaProgress?.error||'']}''')
    cpu2,ram=usage()
    print(json.dumps([eng,key,prog,v,delay,round(100*(cpu2-cpu)/(time.monotonic()-started)),ram,*result]),flush=True)
   except Exception as exc:print('ERROR',eng,key,str(exc)[:110],p.evaluate('[qaAudio.hError,qaAudio.playing,qaAudio.gaiaProgress]'),flush=True)
   p.click('[data-mode=radio]')
