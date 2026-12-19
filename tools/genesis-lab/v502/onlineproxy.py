import os,serve
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(proxy={'server':os.environ['HTTPS_PROXY'],'bypass':'127.0.0.1'},executable_path=os.environ['CHROME'],args=['--no-sandbox'])
 p=b.new_page(ignore_https_errors=True)
 p.on('pageerror',lambda e:print('ERR',e))
 p.on('response',lambda r:print(r.status,r.url.split('?')[0]) if r.status>=400 or '127.0.0.1' not in r.url else None)
 p.on('requestfailed',lambda r:print('network',r.failure,r.url.split('?')[0]))
 p.on('console',lambda e:print('console',e.text[:100]) if e.type=='error' else None)
 p.goto(f'http://127.0.0.1:{serve.sv.server_port}/app/widgets/radio.html?widget=seismic')
 p.wait_for_selector('#stations p')
 print(p.evaluate('navigator.onLine'),p.inner_text('#stations')[:140])
 p.wait_for_timeout(24000);print('after',p.inner_text('#stations')[:140])
