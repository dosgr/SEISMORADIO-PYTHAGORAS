from chrome import *
import psutil,sys
with chrome() as p:
 p.route('**/src/app.js*',lambda r:r.fulfill(response=r.fetch(),body=Path('app/src/app.js').read_text()+'\nwindow.qaAudio=audio;'))
 p.goto(p.url.split('/widgets')[0]+'/?recordings=archive&engine=harmonia&channel=gaia-christmas-songs',wait_until='domcontentloaded')
 p.click('#genesis summary');p.select_option('#gVoice','f1')
 p.click('#play')
 def usage():
  cpu=ram=0
  for proc in psutil.Process().children(recursive=True):
   try:
    t=proc.cpu_times();cpu+=t.user+t.system;ram+=proc.memory_info().rss
   except psutil.Error:pass
  return cpu,round(ram/1048576)
 t0=time.monotonic();last=t0;prev,_=usage()
 for i in range(int(sys.argv[1])):
  p.wait_for_timeout(5000)
  t=time.monotonic();cpu,ram=usage()
  print(json.dumps([round(t-t0,2),round((cpu-prev)*100/(t-last),2),ram,p.evaluate('''()=>{const a=qaAudio;return [a.playing,a.hError,a.context.currentTime,a.hScore?.title,a.produced.length,a.lateTicks||0,a.analyzer.getFloatTimeDomainData(new Float32Array(256))??a.activity.length]}''')]),flush=True)
  last=t;prev=cpu
