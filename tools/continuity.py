from playwright.sync_api import sync_playwright
import os,json
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox'])
 p=b.new_page()
 p.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1') else r.abort())
 p.on('pageerror',lambda e: print('ERROR',e,flush=True))
 p.goto('http://127.0.0.1:8124/dev/?recordings=archive&engine=harmonia')
 p.wait_for_selector('#harmonia select',state='attached')
 p.select_option('#harmonia .selects select >> nth=0','0',force=True)
 p.eval_on_selector('#play','x=>x.click()')
 p.wait_for_timeout(2000)
 def title():return p.locator('#harmonia strong').first.inner_text()
 first=title()
 p.eval_on_selector('#harmonia input[type=range]',"x=>{x.value=999;x.dispatchEvent(new Event('change'))}")
 p.wait_for_timeout(1300)
 print('before',first,title(),p.locator('#harmonia small').first.inner_text(),flush=True)
 assert first==title()
 p.wait_for_timeout(11000)
 print('after',title(),p.locator('#harmonia small').first.inner_text(),p.get_attribute('#play','data-playing'),flush=True)
 assert first!=title() and p.get_attribute('#play','data-playing')=='true'
 b.close()
