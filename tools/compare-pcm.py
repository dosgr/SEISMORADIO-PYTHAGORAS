from playwright.sync_api import sync_playwright
import os
import json
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox']);page=b.new_page()
 page.goto('http://127.0.0.1:8123/dev/widgets/')
 page.evaluate("""async()=>{
 const w=new Worker('/dev/src/data-worker.js',{type:'module'})
 const rows=await new Promise(ok=>{w.onmessage=({data})=>{if(data.records?.length)ok(data.records)};w.postMessage({name:'begin',mode:'priority',archiveOnly:true,forceHistory:true,online:false,seed:140})})
 w.terminate()
 const {attach}=await import('/dev/src/gaia/mixer.mjs')
 const old=window.AudioContext
 let master=0
 const original=window.AudioWorkletNode
 window.AudioWorkletNode=class extends original{constructor(...a){super(...a);master++}}
 window.AudioContext=class extends OfflineAudioContext{constructor(){super(2,44100*4,44100)} async resume(){}}
 async function render(dev,engine,id){
  const {EarthAudio}=await import(dev?'/dev/src/harmonia/bridge.mjs':'/orig/src/gaia/player.mjs')
  const a=new EarthAudio(()=>{})
  if(dev)attach(a,()=>null,()=>{})
  a.engine=engine;a.initialSeed=4021;a.setRows(rows)
  await a.start(id);clearInterval(a.timer)
  window.bankSize=a.bank.size
  a.fill();a.playing=false
  for(const item of a.pending)if(item.time<4)a.note(item.note,item.time,a.layer)
  for(const f of a.queue){
   if(f.start>=4)break
   for(const n of f.phrase.notes)if(n.time+f.start<4)a.note(n,f.start+n.time,a.layer)
  }
  await a.context.audioWorklet.addModule('/dev/QA/checks/capture.js')
  const capture=new original(a.context,'probe',{outputChannelCount:[2]})
  const z1=new Float32Array(2*44100*4),length=z1.length/2
  let done
  const arrived=new Promise(resolve=>done=resolve)
  capture.port.onmessage=e=>{const [off,x,y]=e.data;if(off>=length)return;z1.set(x.subarray(0,length-off),off);z1.set(y.subarray(0,length-off),length+off);if(off+x.length>=length)done()}
  a.analyzer.disconnect();a.analyzer.connect(capture).connect(a.context.destination)
  const buf=await a.context.startRendering();await arrived
  const z=new Float32Array(2*buf.length);z.set(buf.getChannelData(0));z.set(buf.getChannelData(1),buf.length)
  return z1
 }
 window.run=async code=>{
 const [engine,id]=code.split(':');master=0
 const x=await render(false,engine,id),control=await render(false,engine,id),y=await render(true,engine,id)
 let delta=0,peak=0,err=0,n=0
 for(let i=0;i<x.length;i++){let d=Math.abs(y[i]-x[i]);delta=Math.max(delta,d);peak=Math.max(peak,Math.abs(x[i]));err+=d*d;if(d!==0)n++}
 const digest=async a=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a.buffer))).map(x=>x.toString(16).padStart(2,'0')).join('')
 return {code,bankSize,peak,delta,rmse:Math.sqrt(err/x.length),different:n,master,old:await digest(x),repeat:await digest(control),controlPeak:control.reduce((a,v,i)=>Math.max(a,Math.abs(v-x[i])),0),current:await digest(y)}
 }
}""")
 for code in json.load(open('dev/src/gaia/ids.json'))[:41]:
  try: print(json.dumps(page.evaluate('code=>run(code)',code)),flush=True)
  except Exception as e: print(e,flush=True);break
 b.close()
