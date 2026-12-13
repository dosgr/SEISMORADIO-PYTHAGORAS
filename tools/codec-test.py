from playwright.sync_api import sync_playwright
import os,json,subprocess
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox'])
 p=b.new_page()
 p.goto('http://127.0.0.1:8123/dev/build.json')
 for rate in [24000,44100]:
  for fmt in ['FLAC','OGG','MP3']:
   with p.expect_download(timeout=12000) as ev:
    h=p.evaluate("""async ([rate,format])=>{
    const left=Float32Array.from({length:rate*3},(_,i)=>.45*Math.sin(i/9)),right=Float32Array.from(left,x=>-x)
    const w=new Worker('./src/harmonia/'+(format==='MP3'?'mp3':'lossless')+'.mjs',{type:'module'})
    const file=await new Promise((ok,no)=>{w.onmessage=e=>ok(e.data);w.onerror=e=>no(Error(e.message));w.postMessage({left,right,rate,format})})
    const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='audio.'+format;a.click()
    const pcm=Int16Array.from({length:rate*6},(_,i)=>Math.round((i%2?right:left)[i>>1]*32767))
    return [...new Uint8Array(await crypto.subtle.digest('SHA-256',pcm))].map(x=>x.toString(16).padStart(2,'0')).join('')
    }""",[rate,fmt])
   v=subprocess.check_output(['ffmpeg','-v','error','-xerror','-i',str(ev.value.path()),'-f','hash','-hash','sha256','-']).decode().strip().split('=')[-1]
   print(rate,fmt,'decoded',v,'PCM identical',v==h,flush=True)
   if fmt!='MP3':assert h==v
 b.close()
