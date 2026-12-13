from playwright.sync_api import sync_playwright
import os,json
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox'])
 page=b.new_page()
 page.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1') else r.abort())
 page.on('pageerror',lambda e: print('ERROR',e,flush=True))
 root='http://127.0.0.1:8124/dev/widgets/'
 for kind in 'sticker mini radio geometry earth seismic voices fauna nature songs player full'.split():
  page.goto(root)
  page.select_option('#type',kind)
  if kind=='sticker':
   page.wait_for_function("document.querySelector('#preview img').naturalWidth>0");print(kind,'loaded');continue
  page.select_option('#engine','harmonia',force=True)
  code=page.input_value('#code')
  path=page.eval_on_selector('#preview iframe','f=>f.src')
  page.goto(path+'&recordings=archive',wait_until='domcontentloaded')
  if 'radio.html' in path:
   page.wait_for_selector('#channels option',state='attached')
   if kind not in ['seismic','songs']:
    page.eval_on_selector('#play','x=>x.click()');page.wait_for_timeout(1600)
   print(kind,page.title(),page.locator('#state').text_content(),flush=True)
  else:
   page.wait_for_selector('#g-star',state='attached')
   print(kind,page.input_value('#music-engine'),flush=True)
 b.close()
