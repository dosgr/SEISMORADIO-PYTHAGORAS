from chrome import *
with chrome() as p:
 p.route('**/src/app.js*',lambda r:r.fulfill(response=r.fetch(),body=Path('app/src/app.js').read_text()+'\nwindow.qaAudio=audio;'))
 p.goto(p.url.split('/widgets')[0]+'/?recordings=archive&engine=harmonia&channel=gaia-song-zeibekiko',wait_until='domcontentloaded')
 p.click('#genesis summary');p.select_option('#gVoice','f1')
 p.wait_for_function('qaAudio.hOptions && document.querySelector("textarea[aria-label=Ρεφρέν]")')
 p.evaluate("""()=>{let e=document.querySelector('textarea[aria-label=Ρεφρέν]');e.value='Ο άνεμος φυσά.';e.parentNode.querySelector('button').click()}""")
 p.wait_for_function('qaAudio.hOptions.personal');p.click('#play')
 for v in ['f1','f2','m1','m2','duet','hf1','hm2','auto','chiaki','af_heart','am_michael','bf_emma','bm_george','choir']:
  t=time.monotonic()
  if v!='f1':
   g=p.evaluate('qaAudio.generation')
   p.select_option('#gVoice',v if v!='auto' else '')
   p.wait_for_function('g=>qaAudio.generation>g',arg=g,timeout=120000)
  p.wait_for_function('qaAudio.hScore&&(qaAudio.gaiaProgress?.ready||qaAudio.gaiaProgress?.error)',timeout=120000)
  print(v,round(time.monotonic()-t,3),p.evaluate('''async()=>{const a=qaAudio,s=a.hScore;return [a.gaiaProgress,s.title,s.meta.seed,await Promise.all((s.clips[0]||[]).map(async c=>[c.duration,Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',c.getChannelData(0)))).map(n=>n.toString(16).padStart(2,'0')).join('')]))]}'''),flush=True)
