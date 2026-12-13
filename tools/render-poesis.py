# SPDX-License-Identifier: AGPL-3.0-only
from playwright.sync_api import sync_playwright
import time,os,json,subprocess,sys,psutil
from pathlib import Path
out=Path(os.environ.get('OUT','tracks'));out.mkdir(exist_ok=True)
items=['gaia-song-'+x for x in 'laiko zeibekiko rebetiko entechno nisiotiko dimotiko ballad hasapiko cretan pop rock heavy-metal blues'.split()]+['gaia-choir','gaia-grand']
jobs=[(id,300,False) for id in items]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox'])
 for id,seconds,legacy in jobs:
  name='H4-'+id+'-'+str(seconds)
  path=out/(name+'.mp3')
  if path.exists() or len(sys.argv)>1 and id not in sys.argv:continue
  p=b.new_page()
  p.on('pageerror',lambda e: print(e))
  p.goto(os.environ.get('BASE','http://127.0.0.1:8123/dev/')+'build.json')
  start=time.time()
  try:
   print('start',name,flush=True)
   with p.expect_download(timeout=900000) as download:
    stats=p.evaluate("""async ([id,seconds,legacy])=>{
    const ctrl=new AbortController(),{historicalRows}=await import('./src/historical-library.mjs')
    const rows=(await historicalRows(await (await fetch('./data/stations.json')).json(),'priority',1717,0,ctrl.signal)).map(({id,normal,sha256,windowStart,windowEnd,historic,url})=>({id,normal,sha256,windowStart,windowEnd,historic,url}))
    const {render,wav}=await import('./src/harmonia/sound.mjs')
    const names="laiko zeibekiko rebetiko entechno nisiotiko dimotiko ballad hasapiko cretan pop rock heavy-metal blues".split(" "),i=names.indexOf(id.slice(10))
    const meta={id,seconds,q:2,edition:4,theme:[0,16,22,93,109,46,3,51,111,66,82,132,70][i]??(id==="gaia-grand"?121:-1),seed:1830+i,program:'original',language:id==='gaia-grand'?'el':'',rows}
    const {buffer,stats}=await render(meta,ctrl.signal,()=>{},legacy)
    const a=document.createElement('a');a.href=URL.createObjectURL(wav(buffer));a.download='audio.wav';a.click()
    const s=(await import('./src/harmonia/score.mjs')).plan(meta),{sheet}=await import('./src/harmonia/poesis.mjs')
    return {...stats,meta,txt:s.vocal?sheet(s):'',lrc:s.vocal?sheet(s,true):''}
    }""",[id,seconds,legacy])
   for ext in ['txt','lrc']:
    content=stats.pop(ext)
    if content:(out/(name+'.'+ext)).write_text(content)
   stats['wall']=time.time()-start
   stats['browser']=b.version
   stats['rssMiB']=round(sum(x.memory_info().rss for x in psutil.Process().children(recursive=True) if x.is_running())/2**20)
   stats['cpuSecondsCumulative']=sum(sum(x.cpu_times()[:2]) for x in psutil.Process().children(recursive=True) if x.is_running())
   print(name,{k:v for k,v in stats.items() if k not in ('meta','timing')},flush=True)
   subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(download.value.path()),'-metadata','artist=Lykourgos Kekempanos (Λυκ) • DOS.GR','-metadata','title='+stats['title'],'-c:a','libmp3lame','-b:a','128k',str(path)],check=True)
   (out/(name+'.json')).write_text(json.dumps(stats,indent=2))
   download.value.delete()
  except Exception as e:print('ERROR',e,flush=True)
  finally:p.close()
 b.close()
