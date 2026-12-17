from chrome import *
import xml.etree.ElementTree as ET
with chrome() as p:
 p.set_default_timeout(60000)
 root=p.url.split('/widgets')[0]
 p.on('response',lambda r:print('HTTP',r.status,r.url.split(root)[-1][:80],flush=True) if r.status>=400 else None)
 p.on('dialog',lambda dialog:dialog.accept())
 p.route('**/src/app.js*',lambda r:r.fulfill(response=r.fetch(),body=Path('app/src/app.js').read_text()+'\nwindow.qaAudio=audio;'))
 p.goto(root+'/en/?engine=harmonia&recordings=archive&channel=gaia-christmas-songs',wait_until='domcontentloaded')
 p.click('#genesis summary');p.select_option('#gVoice','f1')
 p.wait_for_function('qaAudio.hOptions')
 p.evaluate("""()=>{document.querySelectorAll('details').forEach(e=>{if(e.querySelector('summary')?.textContent.includes('HARMONIA')||e.querySelector('summary')?.textContent.includes('MY GAIA'))e.open=true})}""")
 p.locator('select').filter(has=p.locator('option[value="180"]')).first.evaluate("s=>{s.value=180;s.dispatchEvent(new Event('change'))}")
 p.click('#play');p.wait_for_function('qaAudio.hScore&&qaAudio.produced.length')
 p.click('[data-mode=player]');p.wait_for_selector('#py-mode option',state='attached')
 opts=p.locator('#py-mode').evaluate('e=>Array.from(e.options,x=>x.value)')
 print('games',opts,flush=True)
 for key in ['copy','melody','rhythm','quiz']:
  if key in opts:
   p.select_option('#py-mode',key);p.wait_for_timeout(450)
   print('game',key,p.text_content('#py-task')[:80],flush=True)
 p.click('[data-mode=radio]')
 def click(name):
  p.evaluate("""name=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()===name);if(!b)throw Error(name);b.click()}""",name)
 click('★ Save')
 for name in ['Backup','JSON + Geometry','MIDI','MusicXML · Lead','Lyrics','WAV','MP3','FLAC','Ogg FLAC']:
  with p.expect_download(timeout=160000) as hit:click(name)
  d=hit.value;f=d.path();n=f.stat().st_size
  assert n>16
  if name=='MIDI':assert f.read_bytes().startswith(b'MThd')
  if name.startswith('MusicXML'):ET.parse(f)
  if name=='Backup' or name.startswith('JSON'):assert json.loads(f.read_bytes())
  if name in ['MP3','WAV','FLAC','Ogg FLAC']:
   x=subprocess.run(['ffmpeg','-hide_banner','-i',str(f),'-af','volumedetect','-f','null','-'],capture_output=True,check=True)
   print([s for s in x.stderr.decode().splitlines() if 'max_volume' in s or 'Duration:' in s][:2],flush=True)
  print('download',name,n,flush=True)
 p.reload(wait_until='domcontentloaded');p.wait_for_function('qaAudio.hOptions')
 print('library reload',p.evaluate('JSON.parse(localStorage.getItem("my.gaia.4:/")).length'),flush=True)
