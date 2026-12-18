from quick import *
import time,base64,subprocess
folder=Path('video');folder.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=chrome,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
 p=b.new_page(viewport=dict(width=1080,height=820),service_workers='block')
 init(p)
 p.evaluate('''()=>{localStorage.setItem('genesis.singer','f1');document.querySelector('#gVoice').value='f1';document.querySelector('#play').scrollIntoView({block:'center',behavior:'instant'})}''')
 print('desktop',p.locator('#play').bounding_box())
 p.screenshot(path='shots/desktop.png')
 frames=[]
 def capture(t):
  stop=time.monotonic()+t
  while time.monotonic()<stop:
   name=f'{len(frames)}.jpg'
   frames.append((name,p.evaluate('performance.now()/1000')))
   p.screenshot(path='video/'+name,type='jpeg',quality=84)
   time.sleep(.045)
 capture(.7);p.click('#stationButton');capture(1)
 p.locator('#stationPanel summary').filter(has_text='CHRISTMAS').first.click();capture(.9)
 p.click('#stationPanel [data-station=gaia-christmas-songs]');capture(.65)
 p.click('#play')
 p.wait_for_function('!!a.analyzer')
 begin=p.evaluate('''()=>{let stream=a.context.createMediaStreamDestination();a.analyzer.connect(stream);window.rec=new MediaRecorder(stream.stream);window.chunks=[];rec.ondataavailable=e=>chunks.push(e.data);rec.start();return performance.now()/1000}''')
 capture(2);p.click('#aiToggle');capture(2)
 p.screenshot(path='shots/on.png')
 capture(max(12,p.evaluate('a.hScore.frames.find(f=>f.line>=0).offset+5')))
 print(p.evaluate('[a.aiEnabled,a.gaiaProgress,!!a.aiGate,a.generation,a.hScore.frames.find(f=>f.line>=0)?.offset]'))
 raw=p.evaluate('''()=>new Promise(res=>{rec.onstop=()=>{let r=new FileReader();r.onload=()=>res(r.result.split(',')[1]);r.readAsDataURL(new Blob(chunks))};rec.stop()})''')
 Path('video/audio.webm').write_bytes(base64.b64decode(raw))
 with open('video/list.txt','w') as f:
  for (name,t),(_,u) in zip(frames,frames[1:]):print(f"file '{name}'\nduration {u-t:.4f}",file=f)
  print("file '"+frames[-1][0]+"'",file=f)
 delay=int((begin-frames[0][1])*1000)
 print('delay',delay,'frames',len(frames))
 b.close()
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i','video/list.txt','-i','video/audio.webm','-af',f'adelay={delay}:all=1','-vf','fps=20,format=yuv420p','-c:v','libx264','-threads','3','-preset','veryfast','-crf','20','-c:a','aac','-b:a','160k','-movflags','+faststart','out/GENESIS-v5.0.1-Demo.mp4'],check=True)
