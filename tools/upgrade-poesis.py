from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json,tempfile
with tempfile.TemporaryDirectory(dir='.') as tmp,sync_playwright() as pw:
 path=Path(tmp)/'trial'
 path.symlink_to(Path('orig').resolve())
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox'])
 c=browser.new_context()
 p=c.new_page()
 url='http://127.0.0.1:8124/'+path.relative_to(Path.cwd()).as_posix()+'/?recordings=archive'
 def prepare(page,version):
  page.eval_on_selector('[data-prepare]','e=>e.click()')
  page.wait_for_function("""async name=>{const x=await caches.match(new URL('offline-active',location.href));return !!x&&(await x.json()).build===name}""",arg=version,timeout=90000)
  print('prepared',version,flush=True)
 p.goto(url);p.wait_for_selector('#g-star',state='attached')
 p.eval_on_selector('#g-star','e=>e.click()')
 prepare(p,'gaia-polyphony-300-release')
 path.unlink();path.symlink_to(Path('dev').resolve())
 p.evaluate("async()=>await (await navigator.serviceWorker.ready).update()")
 p.close()
 p=c.new_page();p.wait_for_timeout(900);p.goto(url)
 p.wait_for_selector('option[value=harmonia]',state='attached',timeout=8000)
 print('favorite',p.get_attribute('#g-star','aria-pressed'),flush=True)
 prepare(p,'harmonia-400-poesis')
 p.select_option('#music-engine','harmonia',force=True)
 p.wait_for_selector('#harmonia details button',state='attached')
 p.evaluate("""()=>[...document.querySelectorAll('#harmonia button')].find(x=>x.textContent.includes('165 MB')).click()""")
 p.wait_for_function("""()=>document.querySelector('#harmonia').textContent.includes('EL + EN ✓')""",timeout=180000)
 print('voice cache verified',flush=True)
 c.set_offline(True);p.reload();p.wait_for_selector('#g-star',state='attached')
 p.select_option('#music-engine','harmonia',force=True)
 p.select_option('#channel','gaia-song-laiko',force=True)
 p.eval_on_selector('#play','x=>x.click()')
 p.wait_for_function("()=>document.querySelector('#harmonia strong')?.textContent.includes('19/19')",timeout=180000)
 print('offline EL',p.locator('#harmonia strong').first.inner_text(),flush=True)
 browser.close()
