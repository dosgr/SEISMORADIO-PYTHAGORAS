import os,serve,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox'])
 for s in ['mini&channel=gaia-cats&lock=1','voices&group=voices&channel=gaia-choir&lang=el','songs&lang=el&channel=gaia-song-laiko','seismic']:
  p=b.new_page()
  errors=[];p.on('pageerror',lambda e: errors.append(e.stack))
  p.goto(f'http://127.0.0.1:{serve.sv.server_port}/{sys.argv[1]}/widgets/radio.html?widget='+s)
  p.wait_for_timeout(800)
  print(s,errors,p.evaluate('[document.getElementById("title").textContent,document.getElementById("play").parentElement.hidden,document.querySelectorAll("#stations p").length]'),flush=True)
  if sys.argv[1]=='baseline':assert len(errors)==1 and 'aiEnabled' in errors[0]
  else:assert not errors and p.inner_text('#title')
  p.close()
