from playwright.sync_api import sync_playwright
import os,json
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox'])
 p=b.new_page()
 p.goto('http://127.0.0.1:8123/dev/build.json')
 p.evaluate("""async()=>{
 const {plan,ids}=await import('./src/harmonia/score.mjs')
 const {EarthAudio}=await import('./src/harmonia/bridge.mjs')
 const {mixer,samples,frame,extra,playNote}=await import('./src/harmonia/sound.mjs')
 const rows=await(await fetch('./QA/harmonia/windows.json')).json()
 window.test=async id=>{
 const a=new EarthAudio(()=>{}),c=a.context=new OfflineAudioContext(2,24000*4,24000)
 const s=plan({id,rows,seed:1717,q:2})
 a.bank=await samples(c,s,new AbortController().signal)
 const layer=a.layer={dry:c.createGain(),wet:c.createGain(),nodes:new Set()}
 layer.dry.connect(c.destination)
 const mix=mixer(a,s,layer),f=s.frames[0]
 await extra(a,s,frame(s,f,.01),mix,()=>true)
 for(const n of f.notes)if(n.time<4)playNote(a,n,n.time+.01,mix)
 const result=await c.startRendering()
 const peak=result.getChannelData(0).reduce((x,y)=>Math.max(x,Math.abs(y)),0)
 if(!(peak>.0001))throw Error('silent')
 return {id,peak,sampleSets:a.bank.size}
 }
 }""")
 for code in json.load(open('dev/src/gaia/ids.json'))[5:]:
  try:print(json.dumps(p.evaluate('id=>test(id)',code.split(':')[1])),flush=True)
  except Exception as e: print('ERROR',code,e,flush=True)
 b.close()
