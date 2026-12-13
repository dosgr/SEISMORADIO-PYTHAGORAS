# SPDX-License-Identifier: AGPL-3.0-only
from playwright.sync_api import sync_playwright
import time,os,json,subprocess,sys,psutil
from pathlib import Path
out=Path('music');out.mkdir(exist_ok=True)
items='ambient symphony chamber gaia-song-laiko gaia-song-zeibekiko gaia-song-rebetiko gaia-song-entechno rock jazz gaia-choir gaia-song-pop gaia-grand'.split()
jobs=[(id,300,False) for id in items]+[('ambient',600,False),('chamber',900,False)]+[(id,300,True) for id in ['ambient','chamber','jazz','rock','symphony']]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox'])
 for id,seconds,legacy in jobs:
  name=('A-v3-' if legacy else 'B-v4-')+id+'-'+str(seconds)
  path=out/(name+'.mp3')
  if path.exists() or len(sys.argv)>1 and id not in sys.argv:continue
  p=b.new_page()
  p.on('pageerror',lambda e: print(e))
  p.goto(os.environ.get('BASE','http://127.0.0.1:8123/dev/')+'build.json')
  start=time.time()
  try:
   print('start',name,flush=True)
   with p.expect_download(timeout=300000) as download:
    stats=p.evaluate("""async ([id,seconds,legacy])=>{
    const ctrl=new AbortController(),{historicalRows}=await import('./src/historical-library.mjs')
    const rows=(await historicalRows(await (await fetch('./data/stations.json')).json(),'priority',1717,0,ctrl.signal)).map(({id,normal,sha256,windowStart,windowEnd,historic,url})=>({id,normal,sha256,windowStart,windowEnd,historic,url}))
    const {render,wav}=await import('./src/harmonia/sound.mjs')
    const meta={id,seconds,q:2,seed:1717,program:'original',language:id==='gaia-grand'?'el':'',rows}
    const {buffer,stats}=await render(meta,ctrl.signal,()=>{},legacy)
    const a=document.createElement('a');a.href=URL.createObjectURL(wav(buffer));a.download='audio.wav';a.click()
    return {...stats,meta}
    }""",[id,seconds,legacy])
   stats['wall']=time.time()-start
   stats['browser']=b.version
   stats['rssMiB']=round(sum(x.memory_info().rss for x in psutil.Process().children(recursive=True) if x.is_running())/2**20)
   stats['cpuSecondsCumulative']=sum(sum(x.cpu_times()[:2]) for x in psutil.Process().children(recursive=True) if x.is_running())
   print(name,{k:v for k,v in stats.items() if k!='meta'},flush=True)
   subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(download.value.path()),'-metadata','artist=Lykourgos Kekempanos (Λυκ) • DOS.GR','-metadata','title='+name,'-c:a','libmp3lame','-b:a','128k',str(path)],check=True)
   (out/(name+'.json')).write_text(json.dumps(stats,indent=2))
   download.value.delete()
  except Exception as e:print('ERROR',e,flush=True)
  finally:p.close()
 b.close()
