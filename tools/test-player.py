from playwright.sync_api import sync_playwright
import os,json,time
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
 for loc in ['','en/']:
  ctx=b.new_context(viewport=dict(width=390 if loc else 1366,height=850))
  p=ctx.new_page()
  p.on('pageerror',lambda e: print('ERROR',e,flush=True))
  p.on('console',lambda msg:print('CONSOLE',msg.text[:130],flush=True) if msg.type=='error' else None)
  p.route('**/*',lambda route:route.continue_() if route.request.url.startswith('http://127.0.0.1') else route.abort())
  p.goto('http://127.0.0.1:8124/dev/'+loc+'?recordings=archive')
  p.wait_for_selector('#g-star',state='attached',timeout=8000)
  def show():
   print(loc,p.evaluate("""()=>[document.querySelector('#music-engine').value,document.querySelector('#channel').value,document.querySelector('#engine-state').textContent,document.querySelector('#harmonia strong')?.textContent,document.querySelector('#harmonia small')?.textContent,document.querySelector('#harmonia small:last-child')?.textContent,document.documentElement.scrollWidth,performance.getEntriesByType('resource').filter(r=>r.name.includes('harmonia/')).length]"""),flush=True)
  def sel(k,v):p.select_option('#'+k,v,force=True)
  def click(k):p.eval_on_selector(k,'e=>e.click()')
  show();sel('music-engine','harmonia');p.wait_for_selector('#harmonia input',state='attached')
  click('#play');p.wait_for_timeout(2400);show()
  p.screenshot(path='page'+('en' if loc else 'el')+'.png')
  click('#harmonia details button:nth-of-type(2)')
  print('save',p.eval_on_selector('#harmonia details select','e=>e.length'))
  sel('channel','gaia-song-laiko');p.wait_for_timeout(900);show()
  sel('channel','gaia-choir');p.wait_for_timeout(1500);show()
  sel('music-engine','classic');p.wait_for_timeout(1500);show()
  sel('music-engine','atlas');p.wait_for_timeout(2200);show()
  click('#play');sel('music-engine','harmonia');click('#harmonia details div:nth-of-type(2) button')
  p.wait_for_timeout(1100);show()
  click('#play')
  if not loc:
   click('[data-prepare]')
   for i in range(90):
    p.wait_for_timeout(500)
    ok=p.evaluate("async()=> (await caches.keys()).some(k=>k.includes(':control'))&&!!(await caches.match(new URL('offline-active',location.href)))")
    if ok:break
   print('OFFLINE prepared',ok,p.locator('[data-offline-storage]').inner_text(),flush=True)
   if ok:
    ctx.set_offline(True);p.reload();p.wait_for_timeout(1200)
    sel('music-engine','harmonia');click('#play');p.wait_for_timeout(2500);show()
  ctx.close()
 b.close()
