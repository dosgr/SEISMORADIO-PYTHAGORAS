from chrome import *
with chrome() as p:
 p.set_default_timeout(120000)
 p.route('**/src/app.js*',lambda r:r.fulfill(response=r.fetch(),body=Path('app/src/app.js').read_text()+'\nwindow.qaAudio=audio;'))
 p.goto(p.url.split('/widgets')[0]+'/?recordings=archive&engine=harmonia&channel=gaia-christmas-traditional',wait_until='domcontentloaded')
 p.click('#genesis summary');p.select_option('#gVoice','f1')
 p.click('#play')
 def state():
  return p.evaluate("""()=>{const a=qaAudio,now=a.context.currentTime,f=a.produced.findLast(f=>f.start<=now&&f.end>now&&f.generation===a.generation),b=new Float32Array(256);a.analyzer.getFloatTimeDomainData(b);return [now,a.generation,a.activeEngine,a.playing,a.hError,a.lateTicks||0,a.missingClips||0,f?.phrase.program||'original',document.querySelector('#gBpm').textContent,Math.max(...b.map(x=>Math.abs(x))),a.layer?.nodes.size]}""")
 p.wait_for_function('qaAudio.hScore&&qaAudio.produced.length')
 for eng in ['harmonia','atlas','classic']:
  if eng!='harmonia':
   p.select_option('#music-engine',eng)
   p.select_option('#channel','symphony')
   if not p.evaluate('qaAudio.playing'):p.click('#play')
   p.wait_for_function('eng=>qaAudio.activeEngine===eng&&qaAudio.playing&&qaAudio.layer',arg=eng)
  for prog in ['original','wind','meditation','sleep','focus']:
   p.select_option('#orchestra-program',prog)
   for tempo in [8,0,-4,4,0]:
    p.eval_on_selector('#gTempo','(e,t)=>{e.value=t;e.dispatchEvent(new Event("input"))}',tempo)
    p.wait_for_timeout(3700)
    print(json.dumps([eng,prog,tempo,*state()]),flush=True)
   if eng!='harmonia':
    p.evaluate("""async()=>{const a=qaAudio,{replayTempo}=await import('/src/genesis/performance.mjs'),e=await import(a.activeEngine==='classic'?'/src/phrase-score.mjs':'/src/orchestra/atlas.mjs')
     for(const f of a.produced.filter(x=>x.generation===a.generation&&x.performance)){
      let remade=replayTempo(e.generatePhrase(f.before,f.inputs).phrase,f.performance,a.activeEngine==='classic')
      if(JSON.stringify(remade)!==JSON.stringify(f.phrase))throw Error('Playback recipe mismatch')
     }}""")
   p.click('#gRandom');p.wait_for_function('qaAudio.playing&&qaAudio.layer')
