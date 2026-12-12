from check import *
import base64,wave,json
with sync_playwright() as p:
 b=launch(p,'chromium');page=b.new_page()
 page.goto('http://127.0.0.1:8123/widgets/')
 page.evaluate("""async()=>{
 const {EarthAudio}=await import('/src/gaia/player.mjs'),{catalog}=await import('/src/gaia/catalog.mjs')
 const {compose,songDesign}=await import('/src/gaia/score.mjs'),{song,lineParts}=await import('/src/gaia/lyrics.mjs')
 const {sing}=await import('/src/gaia/director.mjs')
 const w=new Worker('/src/data-worker.js',{type:'module'})
 const rows=await new Promise(ok=>{w.onmessage=({data})=>{if(data.records?.length)ok(data.records)};w.postMessage({name:'begin',mode:'priority',archiveOnly:true,forceHistory:true,online:false,seed:140})})
 w.terminate()
 window.ids=Object.values(catalog).filter(p=>p.group==='songs').map(p=>p.id)
 let worker,lang
 window.sample=async id=>{
 const profile=catalog[id],d=songDesign(profile),score=song(12+profile.i,profile.language,true,d)
 if(lang!==profile.language){worker?.terminate();worker=new Worker('/src/gaia/neural/singer.mjs',{type:'module'});lang=profile.language}
 const line=score.lines[0]
 const data=await new Promise((ok,fail)=>{worker.onmessage=e=>e.data.error?fail(Error(e.data.error)):ok(e.data);worker.onerror=e=>fail(Error(e.message));worker.postMessage({...lineParts(line)[0],id})})
 const {pcm,rate,contour,ms}=data
 if(contour)line.contour=contour.map(c=>c.sample/rate)
 const phrase=compose(profile,rows,3,12,'original',{score,at:3})
 const audio=new EarthAudio(()=>{}),c=audio.context=new OfflineAudioContext(2,Math.ceil(24000*(phrase.duration+.25)),24000)
 const buffer=c.createBuffer(1,pcm.length,rate);buffer.copyToChannel(pcm,0)
 const layer=audio.layer={gaia:profile,dry:c.createGain(),wet:c.createGain(),nodes:new Set()}
 audio.gaiaChoice=()=>profile;audio.bank=await audio.loadBank(profile.base,new AbortController().signal)
 layer.dry.gain.value=.78;layer.dry.connect(c.destination)
 for(const n of phrase.notes)audio.note(n,.08+n.time,layer)
 sing(audio,{clips:[buffer],start:.08},{bus:()=>c.destination})
 const out=await c.startRendering()
 let peak=0,sum=0,y=new Int16Array(out.length*2)
 for(let k=0;k<2;k++)out.getChannelData(k).forEach((v,i)=>{sum+=v*v;peak=Math.max(peak,Math.abs(v));y[i*2+k]=Math.max(-32767,Math.min(32767,Math.round(v*24000)))})
 let raw=new Uint8Array(y.buffer),s='';for(let i=0;i<raw.length;i+=16000)s+=String.fromCharCode(...raw.subarray(i,i+16000))
 let vocal=0;for(let x of pcm)vocal=Math.max(vocal,Math.abs(x))
 return {id,lyric:line.text,voice:line.voices[0],ms,vocal,seconds:pcm.length/rate,barPair:phrase.duration,peak,rms:Math.sqrt(sum/y.length),wav:btoa(s)}
 }
 }""")
 for code in page.evaluate('ids'):
  try:
   data=page.evaluate("i=>sample(i)",code)
   raw=base64.b64decode(data.pop('wav'))
   assert data['rms']>0 and data['vocal']>.002 and data['seconds']<data['barPair']
   with wave.open('finalqa/audio/'+code+'.wav','wb')as f:
    f.setparams((2,2,24000,0,'NONE',''));f.writeframes(raw)
   print(json.dumps(data,ensure_ascii=False),flush=True)
  except Exception as e:print('FAIL',code,str(e)[:320],flush=True)
 b.close()
