from chrome import *
with chrome() as p:
 p.set_default_timeout(45000)
 p.route('**/src/app.js*',lambda r:r.fulfill(response=r.fetch(),body=Path('app/src/app.js').read_text()+'\nwindow.qaAudio=audio;'))
 p.goto(p.url.split('/widgets')[0]+'/?recordings=archive&engine=harmonia&channel=gaia-song-zeibekiko',wait_until='domcontentloaded')
 p.click('#genesis summary');p.select_option('#gVoice','f1')
 assert p.is_checked('#gBoost')
 p.uncheck('#gBoost');p.reload(wait_until='domcontentloaded');p.wait_for_selector('#gRandom');assert not p.is_checked('#gBoost')
 p.eval_on_selector('#gBoost','x=>x.click()')
 p.click('#play')
 def wait(j):
  p.wait_for_function('j=>qaAudio.generation>j&&qaAudio.produced.at(-1)?.generation===qaAudio.generation',arg=j)
 wait(0)
 for eng in ['harmonia','classic','atlas']:
  if eng!='harmonia':
   p.select_option('#music-engine',eng);p.select_option('#channel','ambient')
   j=p.evaluate('qaAudio.generation');p.click('#play');wait(j)
  j=p.evaluate('qaAudio.generation')
  for i in range(-8,17):
   a=p.evaluate('''v=>{const x=document.querySelector('#gTempo'),a=qaAudio,t=performance.now();x.value=v;x.dispatchEvent(new Event('input'));x.dispatchEvent(new Event('change'));return [performance.now()-t,a.generation,a.playing,a.hScore?.meta.speed,a.queue[0]?.phrase?.duration,a.hRun?.position()?.index]}''',i/2)
   assert a[1]==j and a[2]
   print('tempo',eng,i/2,a,flush=True)
  hashes=set()
  for k in range(10):
   t=time.time();p.click('#gRandom');wait(j)
   a=p.evaluate("""async()=>{const a=qaAudio,f=a.produced.find(x=>x.generation===a.generation),notes=f.phrase.notes.map(n=>[n.time,n.pitch,n.duration]);return [a.generation,a.engine,document.querySelector('#channel').value,document.querySelector('#gVoice').value,a.initialSeed,Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(notes))))).slice(0,8).join('-'),a.hError]}""")
   j=a[0];hashes.add(a[5]);print('random',round((time.time()-t)*1000),a,flush=True)
   assert a[1:4]==[eng,'gaia-song-zeibekiko' if eng=='harmonia' else 'ambient','f1']
  print('distinct',eng,len(hashes),flush=True)
  p.click('#play')
 for w,h in [(360,800),(390,844),(768,1024),(1440,900)]:
  p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(200)
  print('viewport',w,p.evaluate('[document.documentElement.scrollWidth,document.querySelector("#gTempo").offsetWidth]'))
