from playwright.sync_api import sync_playwright
import os,json,subprocess
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox'])
 p=b.new_page()
 p.on('dialog',lambda dialog:dialog.accept())
 p.on('pageerror',lambda e: print('ERROR',e,flush=True))
 p.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1') else r.abort())
 p.goto('http://127.0.0.1:8124/dev/?recordings=archive&engine=harmonia')
 p.wait_for_selector('#harmonia select',state='attached')
 p.select_option('#harmonia .selects select:first-of-type >> nth=0','180',force=True)
 p.eval_on_selector('#play','x=>x.click()')
 p.wait_for_timeout(1600)
 for k in ['world','autopilot','player','creation','radio']:
  p.eval_on_selector('[data-mode="'+k+'"]','x=>x.click()');p.wait_for_timeout(420)
  print(k,p.get_attribute('[data-mode="'+k+'"]','aria-pressed'),flush=True)
 for idx in [3,4,5,8,7,9,10]:
  with p.expect_download(timeout=90000) as ev:p.eval_on_selector('#harmonia details button:nth-of-type('+str(idx)+')','x=>x.click()')
  f=ev.value
  print(f.suggested_filename,os.stat(f.path()).st_size,flush=True)
  if idx==3:
   d=json.load(open(f.path()));assert d['meta']['seconds']==180 and len(d['geometry'])==len(d['frames'])
  if idx==5:
   import xml.etree.ElementTree as ET
   ET.parse(f.path())
  if idx>5:print(subprocess.check_output(["ffmpeg","-v","error","-xerror","-i",str(f.path()),"-f","md5","-"]),flush=True);print(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(f.path())]),flush=True)
 p.eval_on_selector('#harmonia input[type=range]',"x=>{x.value=980;x.dispatchEvent(new Event('change'))}")
 p.wait_for_timeout(1200)
 print('seek',p.locator('#harmonia small').first.inner_text(),flush=True)
 p.wait_for_timeout(12000)
 print('end',p.get_attribute('#play','data-playing'),flush=True)
 b.close()
