from chrome import *
import psutil
def check(p):
 p.set_default_timeout(120000)
 root=p.url.split('/widgets')[0]
 p.goto(root+'/?recordings=archive&engine=harmonia',wait_until='domcontentloaded')
 p.wait_for_selector('#genesis')
 p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
 p.eval_on_selector('[data-prepare]','e=>e.click()')
 p.wait_for_function('document.querySelector("[data-prepare]").disabled')
 p.wait_for_function('!document.querySelector("[data-prepare]").disabled')
 print(p.text_content('[data-offline-storage] output'),flush=True)
 p.reload(wait_until='domcontentloaded')
 def preview(v):
  p.eval_on_selector('#genesis','e=>e.open=true')
  p.select_option('#gVoice',v)
  t=time.monotonic();peak=0
  p.click('#gPreview')
  while p.is_disabled('#gPreview') and time.monotonic()-t<110:
   rss=0
   for x in psutil.Process().children(recursive=True):
    try:rss+=x.memory_info().rss
    except psutil.Error:pass
   peak=max(peak,rss);p.wait_for_timeout(250)
  print(v,round(time.monotonic()-t,2),round(peak/1048576),p.text_content('#gStatus'),flush=True)
 preview('chiaki')
 print(p.evaluate('caches.keys()'),flush=True)
 p.context.set_offline(True);p.unroute('**/*')
 p.goto(root+'/en/',wait_until='domcontentloaded')
 p.wait_for_selector('#genesis',timeout=12000)
 print('offline',p.title(),p.evaluate("!!navigator.serviceWorker.controller"),flush=True)
 preview('f2');preview('chiaki')
with chrome() as p:check(p)
