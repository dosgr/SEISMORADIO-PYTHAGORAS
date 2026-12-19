import os,tarfile,serve,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
with tempfile.TemporaryDirectory(dir='.') as tmp,sync_playwright() as pw:
 with tarfile.open('out/GAIA-GENESIS-v5.0.2-cPanel.tar.gz') as t:t.extractall(tmp,filter='data')
 u=f'http://127.0.0.1:{serve.sv.server_port}/{Path(tmp).name}/'
 b=pw.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox'])
 c=b.new_context(service_workers='block');c.add_init_script(open('suite.py').read().split('meter="""')[1].split('"""')[0])
 p=c.new_page();p.on('pageerror',lambda e:print('ERR',e))
 p.goto(u+'widgets/radio.html?widget=seismic')
 p.wait_for_selector('#stations p')
 p.evaluate('''window.updates=0;new MutationObserver(()=>updates++).observe(stations,{childList:true})''')
 print('rows',p.locator('#stations p').count())
 q=c.new_page();q.on('pageerror',lambda e:print('ERR',e))
 for lang in ['','en/']:
  q.goto(u+lang+'?recordings=archive',wait_until='domcontentloaded')
  q.wait_for_selector('#aiToggle');print(q.evaluate('[document.title,document.documentElement.lang,play.offsetWidth,boost20.ariaPressed,gTempo.value,gVoiceTempo.value,gVoice.length,aiToggle.ariaChecked]'))
  q.click('#play');q.wait_for_function('m.hits>8');print('signal',q.evaluate('m'))
  q.click('#play')
 q.goto(u+'widgets/radio.html?widget=radio&engine=classic&channel=ambient')
 for i in range(2):
  if i:q.reload()
  q.click('#play');q.wait_for_function('m.hits>6');print('classic',i,q.evaluate('m'));q.click('#play')
 p.bring_to_front();p.wait_for_function('updates>=1',timeout=45000)
 print('seismic',p.evaluate('[updates,stations.children.length,m.contexts]'))
