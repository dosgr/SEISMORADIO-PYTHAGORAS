from chrome import *
with chrome() as p:
 p.set_default_timeout(120000)
 p.route('**/src/app.js*',lambda r:r.fulfill(response=r.fetch(),body=Path('app/src/app.js').read_text()+'\nwindow.qaAudio=audio;'))
 for lang in ['','en/']:
  p.goto(p.url.split('/widgets')[0].split('/en/')[0].split('?')[0].rstrip('/')+'/'+lang+'?recordings=archive&engine=atlas&channel=gaia-christmas-songs',wait_until='domcontentloaded')
  p.click('#play')
  p.wait_for_function('qaAudio.gaiaProgress?.done>=1||qaAudio.gaiaProgress?.error')
  print(lang,'first',p.evaluate('qaAudio.gaiaProgress'),flush=True)
  p.wait_for_function("qaAudio.gaiaProgress?.error||qaAudio.produced.some(f=>f.clips?.length&&f.phrase.lyric)",timeout=700000)
  print(lang,'clips',p.evaluate('''()=>{const f=qaAudio.produced.find(f=>f.clips?.length&&f.phrase.lyric);return [qaAudio.gaiaProgress, f?.phrase.lyric, f?.clips.map(x=>[x.duration,x.getChannelData(0).reduce((a,v)=>Math.max(a,Math.abs(v)),0)])]}'''),flush=True)
  assert not p.evaluate('qaAudio.gaiaProgress?.error')
  p.click('#play')
