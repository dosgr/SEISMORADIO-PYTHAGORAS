from playwright.sync_api import sync_playwright
from pathlib import Path
import http.server,threading,functools,os,contextlib,json,base64,time,subprocess
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
@contextlib.contextmanager
def chrome():
 sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=os.environ.get('SITE','app')))
 threading.Thread(target=sv.serve_forever,daemon=True).start()
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ.get('CHROME',str(Path('chrome-headless-shell-linux64/chrome-headless-shell').resolve())),args=['--no-sandbox','--disable-background-networking','--autoplay-policy=no-user-gesture-required'])
  p=b.new_page(service_workers='block' if os.getenv('BLOCK_SW') else 'allow');p.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1:') else r.abort())
  p.on('pageerror',lambda e:print('ERROR',str(e)[:200],flush=True))
  p.goto('http://127.0.0.1:'+str(sv.server_port)+'/widgets/',wait_until='domcontentloaded')
  try:yield p
  finally:b.close();sv.shutdown()
