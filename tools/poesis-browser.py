from playwright.sync_api import sync_playwright
import os,json
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
 for loc in ['','en/']:
  ctx=b.new_context(viewport=dict(width=390 if loc else 1366,height=850),permissions=['clipboard-write','clipboard-read'])
  p=ctx.new_page()
  p.set_default_timeout(90000)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1') else r.abort())
  p.goto('http://127.0.0.1:8124/'+os.getenv('ROOT','dev')+'/'+loc+'?recordings=archive&engine=harmonia')
  p.wait_for_selector('#harmonia select',state='attached')
  def click(k):p.eval_on_selector(k,'e=>e.click()')
  def button(name):p.evaluate("name=>[...document.querySelectorAll('#harmonia button')].find(x=>x.textContent.includes(name)).click()",name)
  def wait(js):p.wait_for_function("()=>"+js)
  click('#play')
  wait("document.querySelector('#harmonia strong').textContent.includes(' · ')")
  assert p.evaluate("performance.getEntriesByType('resource').filter(x=>/lex.gz|onnx$/.test(x.name)).length")==0
  button('★')
  assert p.eval_on_selector('#harmonia details select','x=>x.length')==1
  print(loc,'instrumental save + no neural requests',flush=True)
  p.select_option('#channel','gaia-song-pop' if loc else 'gaia-song-laiko',force=True)
  wait("document.querySelector('#harmonia details:nth-of-type(2)').hidden===false")
  p.eval_on_selector('#harmonia','x=>{x.open=true;x.querySelectorAll("details")[1].open=true}')
  wait("document.querySelector('#harmonia h3').textContent.length>0")
  p.select_option('#harmonia details:nth-of-type(2) select','0',force=True)
  wait("document.querySelector('#harmonia h3').textContent.includes('"+("first kiss" if loc else "πρώτο φιλί")+"')")
  print('theme',p.locator('#harmonia h3').inner_text(),flush=True)
  p.eval_on_selector('#harmonia textarea','x=>x.parentElement.open=true')
  data='A candle in the night\nI write a little song\nA candle in the night\nI hold the light of dawn' if loc else 'Ένα μικρό αστέρι\nΦωτίζει το πρωί\nΈνα μικρό αστέρι\nΜια νότα στη βροχή'
  p.eval_on_selector('#harmonia textarea','(x,t)=>x.value=t',data)
  button('Apply' if loc else 'Εφαρμογή')
  p.wait_for_timeout(2500)
  print('notice',p.eval_on_selector('#harmonia [role=status]','x=>x.textContent'),flush=True)
  p.wait_for_function("v=>document.querySelector('#harmonia h3').textContent===v",arg=data.splitlines()[0],timeout=30000)
  button('Copy' if loc else 'Αντιγραφή');p.wait_for_timeout(500)
  assert data.splitlines()[0] in p.evaluate("navigator.clipboard.readText()")
  for ext in ['LRC','TXT','JSON']:
   with p.expect_download() as ev:button(ext)
   text=ev.value.path().read_text()
   assert data.splitlines()[0] in text
   if ext=='JSON':assert json.loads(text)['meta']['custom']['lines']==data.splitlines()
   print(ext,len(text),flush=True)
  button('★');button('Clear history' if loc else 'Εκκαθάριση')
  assert p.evaluate("!Object.keys(localStorage).some(x=>x.startsWith('poesis.4'))")
  wait("!!document.querySelector('#harmonia [aria-current=true]')")
  print('sync',p.locator('#harmonia [aria-current=true]').first.inner_text(),'width',p.evaluate('document.documentElement.scrollWidth'),errors,flush=True)
  assert not errors
  ctx.close()
 b.close()
