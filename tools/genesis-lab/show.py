from chrome import *
import sys
with chrome() as p:
 p.set_default_timeout(25000)
 p.set_viewport_size(dict(width=1500,height=1000))
 p.route('**/src/app.js*',lambda r:r.fulfill(response=r.fetch(),body=Path('app/src/app.js').read_text()+'\nwindow.qaAudio=audio;'))
 p.goto(p.url.split('/widgets')[0]+'/?recordings=archive&engine=harmonia&channel=gaia-christmas-traditional',wait_until='domcontentloaded')
 p.click('#genesis summary');p.select_option('#gVoice','f1')
 print(p.evaluate('document.querySelector("#channel").options.length'))
 p.click('#play')
 for i,slug in enumerate(['traditional','symphony','jazz','ambient','songs']):
  mode=['world','autopilot'][i%2]
  if i:p.select_option('#channel','gaia-christmas-'+slug)
  p.click('[data-mode='+mode+']')
  p.wait_for_function('slug=>qaAudio.hScore?.meta.id==="gaia-christmas-"+slug&&document.querySelector("#py-art canvas")',arg=slug)
  p.wait_for_timeout(1750)
  e=p.locator('#sea-window')
  e.screenshot(path='media/'+slug+'.png')
  print(slug,mode,p.evaluate('''()=>{let x=new Float32Array(256);qaAudio.analyzer.getFloatTimeDomainData(x);return [{...document.querySelector("#py-art canvas").dataset},Math.max(...x),qaAudio.lateTicks||0]}'''),flush=True)
  if 'quick' in sys.argv:break
  if i in (0,1,4):
   data=p.evaluate("""async()=>{
    const el=document.querySelector('#py-art canvas'),a=qaAudio,stream=el.captureStream(15),d=a.context.createMediaStreamDestination()
    a.volumeNode.connect(d);stream.addTrack(d.stream.getAudioTracks()[0])
    const rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8,opus',videoBitsPerSecond:2300000}),chunks=[]
    rec.ondataavailable=e=>chunks.push(e.data)
    const result=new Promise(ok=>rec.onstop=()=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.readAsDataURL(new Blob(chunks))})
    rec.start(500);await new Promise(ok=>setTimeout(ok,12500));rec.stop();a.volumeNode.disconnect(d)
    return await result
   }""")
   Path('tmp/'+slug+'.webm').write_bytes(base64.b64decode(data))
  p.click('[data-mode=radio]')
 p.select_option('#channel','ambient');p.click('[data-mode=world]')
 p.wait_for_selector('#py-art svg');p.wait_for_timeout(1200)
 print('restored',p.locator('#py-art canvas').count(),p.locator('#py-art svg').count())
