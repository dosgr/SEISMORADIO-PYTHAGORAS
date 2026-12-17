from chrome import *
import psutil,sys
def usage():
 cpu=r=0
 for x in psutil.Process().children(recursive=True):
  try:
   u=x.cpu_times();cpu+=u.user+u.system;r+=x.memory_info().rss
  except psutil.Error:pass
 return cpu,round(r/1048576)
for voice in 'f1 f2 m1 m2 duet choir chiaki hf1 hm2 auto af_heart am_michael bf_emma bm_george'.split():
 with chrome() as p:
  p.set_default_timeout(120000)
  p.add_init_script('''window.stats=[];const C=AudioBufferSourceNode.prototype,S=C.start;C.start=function(...args){stats.push([performance.now(),this.buffer.duration]);return S.apply(this,args)}''')
  p.goto(p.url.split('/widgets')[0]+'/?recordings=archive&engine=harmonia',wait_until='domcontentloaded')
  p.click('#genesis summary');p.select_option('#gVoice',voice if voice!='auto' else '')
  for i in range(2):
   a,_=usage();t=time.monotonic();rss=0
   p.evaluate('stats=[];document.querySelector("#gPreview").click()')
   while p.evaluate('document.querySelector("#gPreview").disabled'):
    rss=max(rss,usage()[1]);p.wait_for_timeout(125)
    if time.monotonic()-t>120:raise TimeoutError()
   sec=time.monotonic()-t;cpu,r=usage()
   print(json.dumps([voice,i,round(sec,3),max(rss,r),round(100*(cpu-a)/sec,2),p.evaluate('stats.splice(0)'),p.text_content('#gStatus')],ensure_ascii=False),flush=True)
