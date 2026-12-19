import serve
from playwright.sync_api import sync_playwright
import time,sys,json,psutil,base64,wave,os
site=sys.argv[1]
url='http://127.0.0.1:'+str(serve.sv.server_port)+'/'+site+'/'
def usage():
 cpu=r=0
 for x in psutil.Process().children(recursive=True):
  try:u=x.cpu_times();cpu+=u.user+u.system;r+=x.memory_info().rss
  except:pass
 return cpu,round(r/1048576)
def log(*a):
 print(*a,flush=True)
 with open('results/'+site+'-alt.jsonl','a') as f:f.write(json.dumps(a)+'\n')
def page(w=1280):
 p=b.new_page(viewport=dict(width=w,height=850),service_workers='block',has_touch=w<1000)
 p.set_default_timeout(45000)
 p.on('pageerror',lambda e:print('ERR',e,flush=True))
 p.route('**/src/app.js*',lambda r:r.fulfill(response=r.fetch(),body=open(site+'/src/app.js').read()+'\nwindow.qaAudio=audio;window.readyMs=performance.now()'))
 p.add_init_script('''window.framesMs=[];let last=0;function frame(t){if(last)framesMs.push(t-last);last=t;requestAnimationFrame(frame)}requestAnimationFrame(frame)
 window.starts=[];const S=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){if(window.capture){let z=this.buffer.getChannelData(0);let pcm=new Int16Array(z.length);for(let i=0;i<z.length;i++)pcm[i]=Math.round(32767*Math.max(-1,Math.min(1,z[i])));let raw='',d=new Uint8Array(pcm.buffer);for(let i=0;i<d.length;i+=16000)raw+=String.fromCharCode(...d.subarray(i,i+16000));starts.push([performance.now()-t0,this.buffer.sampleRate,this.buffer.duration,btoa(raw)])}return S.apply(this,args)}''')
 return p
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').environ['CHROME'],args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
 if 'general' in sys.argv:
  for run in range(6):
   for site in (['baseline','app'] if run%2==0 else ['app','baseline']):
    w=1280;rate=1;url='http://127.0.0.1:'+str(serve.sv.server_port)+'/'+site+'/'
    p=page(w);cdp=p.context.new_cdp_session(p);cdp.send('Emulation.setCPUThrottlingRate',{'rate':rate})
    if w==390:cdp.send('Network.emulateNetworkConditions',dict(offline=False,latency=30,downloadThroughput=1500000,uploadThroughput=750000))
    try:
     cpu,_=usage();t=time.time()
     p.goto(url+'?recordings=archive&engine=harmonia&channel=gaia-christmas-songs',wait_until='domcontentloaded');p.wait_for_function('window.qaAudio!==undefined')
     p.evaluate('''window.t0=performance.now();document.querySelector('#play').click()''')
     p.wait_for_function('''()=>{let x=new Float32Array(512);qaAudio.analyzer?.getFloatTimeDomainData(x);if(x.some(v=>Math.abs(v)>.001)){window.signalMs=performance.now()-t0;return true}}''')
     p.wait_for_timeout(600)
     c,r=usage()
     log('general',w,run,*p.evaluate('''[readyMs,performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd,signalMs,performance.getEntriesByType('resource').reduce((n,x)=>n+x.transferSize,0),1000*framesMs.length/framesMs.reduce((a,b)=>a+b,0),Math.max(...framesMs),qaAudio.lateTicks||0]'''),(c-cpu)*100/(time.time()-t),r)
    except Exception as e:log('fail',w,str(e)[:120])
    p.close()
 if 'voices' in sys.argv:
  for lang in ['el','en']:
   p=page();p.goto(url+('en/' if lang=='en' else '')+'?recordings=archive&engine=harmonia',wait_until='domcontentloaded');p.wait_for_function('window.qaAudio!==undefined')
   if site=='app':p.click('#aiToggle')
   p.click('#genesis summary')
   for v in ['f1','f2','m1','m2','duet','choir','hf1','hm2','','af_heart','am_michael','bf_emma','bm_george','chiaki']:
    p.select_option('#gVoice',v)
    for rep in range(2):
     try:
      cpu,_=usage();t=time.time()
      p.evaluate('''window.capture=true;starts=[];window.t0=performance.now();document.querySelector('#gPreview').click()''')
      p.wait_for_function('!document.querySelector("#gPreview").disabled',timeout=90000)
      c,r=usage();arr=p.evaluate('starts');assert arr,p.text_content('#gStatus')
      log('voice',lang,v or 'auto',rep,arr[0][0],arr[0][2],len(arr),(c-cpu)*100/(time.time()-t),r)
      if not rep:
       for i,(_,sr,_,raw) in enumerate(arr):
        with wave.open(f'listen/{lang}-{v or "auto"}-{site}-{i}.wav','wb') as f:f.setparams((1,2,sr,0,'NONE',''));f.writeframes(base64.b64decode(raw))
     except Exception as e:log('fail',v,str(e)[:120]);break
   p.close()
 b.close()
