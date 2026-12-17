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
 p.route('**/src/app.js*',lambda r:r.fulfill(response=r.fetch(),body=Path('app/src/app.js').read_text()+'\nwindow.qaAudio=audio;'))
 p.goto(p.url.split('/widgets')[0]+'/?recordings=archive&engine=harmonia&channel=gaia-christmas-songs',wait_until='domcontentloaded')
 p.click('#genesis summary');p.select_option('#gVoice','f1')
 p.click('#play');p.click('[data-mode=autopilot]')
 p.wait_for_selector('#py-art canvas')
 t0=last=time.monotonic();prev,_=usage()
 while True:
  p.wait_for_timeout(10000)
  t=time.monotonic();cpu,ram=usage()
  state=p.evaluate('''()=>{const a=qaAudio,x=new Float32Array(256);a.analyzer.getFloatTimeDomainData(x)
  return [a.playing,a.hError,a.context.currentTime,a.generation,a.lateTicks||0,a.missingClips||0,Math.max(...x.map(Math.abs)),!!document.querySelector("#py-art canvas"),a.hScore?.title,a.layer?.nodes.size]}''')
  print(json.dumps([round(t-t0,2),round((cpu-prev)*100/(t-last),2),ram,state],ensure_ascii=False),flush=True)
  last=t;prev=cpu
  if state[2]>7210 and t-t0>7200:break
  if not state[0] or t-t0>7550:raise Exception(state)
