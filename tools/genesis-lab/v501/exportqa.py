from quick import *
import json,time
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=chrome,args=['--no-sandbox'])
 p=b.new_page(service_workers='block');init(p);p.set_default_timeout(60000)
 p.on('dialog',lambda d:d.accept())
 p.wait_for_selector('#harmonia select')
 p.locator('#harmonia select').first.select_option('180')
 p.click('#play');p.wait_for_function('a.hScore?.meta.seconds===180')
 p.evaluate("""()=>{document.querySelectorAll('#harmonia details').forEach(x=>x.open=true);document.querySelector('#genesis').open=true}""")
 p.select_option('#gVoice','f1')
 def action(name):
  p.locator('#harmonia button').filter(has_text=name).first.evaluate('b=>b.click()')
 for on in [False,True]:
  if on:p.click('#aiToggle');p.wait_for_function('a.gaiaProgress?.ready')
  action('★')
  print('saved',p.evaluate('JSON.parse(localStorage.getItem("my.gaia.4:/app/"))[0].meta.aiEnabled'))
  for label in (['JSON','MIDI','MusicXML','TXT','LRC','WAV','MP3','FLAC','Ogg FLAC'] if not on else ['JSON','WAV']):
   try:
    with p.expect_download(timeout=40000) as ev:action(label)
    f=ev.value.path()
    print(on,label,f.stat().st_size,f.read_bytes()[:8])
    if label=='JSON':assert json.loads(f.read_text())['meta']['aiEnabled']==on
   except Exception as e:print('fail',label,str(e)[:70])
