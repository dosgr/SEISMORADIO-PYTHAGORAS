from quick import *
import json
rows=json.load(open('Source/qa/rows.json'))['priority']
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=chrome,args=['--no-sandbox'])
 for id,ai in [('ambient',False),('gaia-christmas-songs',True)]:
  for site in ['baseline','app']:
   p=b.new_page(service_workers='block')
   p.goto(url.replace('/app/',f'/{site}/')+'build.json')
   print(site,id,p.evaluate("""async meta=>{
    const {render}=await import('./src/harmonia/sound.mjs')
    localStorage.setItem('genesis.singer','f1')
    const {buffer,stats}=await render(meta,new AbortController().signal)
    const hashes=[]
    for(let i=0;i<2;i++)hashes.push(Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buffer.getChannelData(i))),b=>b.toString(16).padStart(2,'0')).join(''))
    return [stats.seconds,stats.peak,stats.rms,stats.lines,hashes]
   }""",dict(id=id,seed=437,rows=rows,q=1,edition=4,speed=1,program='original',seconds=180,singer='f1',aiEnabled=ai)),flush=True);p.close()
