from chrome import *
with chrome() as p:
 p.set_default_timeout(90000)
 root=p.url.split('/widgets')[0]
 p.goto(root+'/?recordings=archive&engine=harmonia',wait_until='domcontentloaded')
 p.wait_for_selector('#genesis')
 p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
 p.eval_on_selector('[data-prepare]','e=>e.click()')
 p.wait_for_function('document.querySelector("[data-prepare]").disabled')
 p.wait_for_function('!document.querySelector("[data-prepare]").disabled')
 print(p.text_content('[data-offline-storage] output'),p.evaluate('caches.keys()'),flush=True)
 p.context.set_offline(True)
 p.unroute('**/*')
 p.goto(root+'/en/',wait_until='domcontentloaded')
 p.wait_for_selector('#genesis',timeout=12000)
 print('offline',p.title(),p.evaluate("!!navigator.serviceWorker.controller"))
 p.click('#genesis summary');p.select_option('#gVoice','f2');p.click('#gPreview')
 p.wait_for_function('!document.querySelector("#gPreview").disabled')
 print(p.text_content('#gStatus'))
