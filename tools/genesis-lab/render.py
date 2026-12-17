from chrome import *
import sys,re,resource
mode=sys.argv[1]
rows=json.load(open('qa/rows.json'))['priority']
ids=[x[0] for x in json.load(open('qa/plans.json'))]
src=Path('app/src/harmonia/sound.mjs').read_text()
body=src[src.index(' const s=plan(meta)'):src.index('export function wav')].rstrip()[:-1]
body=body.replace('normalize(buffer);','')
body=body.replace('Math.round(rate*s.length)','rate*6').replace('audio.input.connect(high).connect(c.destination)',"""await c.audioWorklet.addModule('/src/master-worklet.js')
 audio.input.connect(high).connect(new AudioWorkletNode(c,'earth-master',{outputChannelCount:[2]})).connect(c.destination)""").replace("import('../orchestra/atlas.mjs')","import(legacy==='Classic'?'/src/phrase-score.mjs':'/src/orchestra/atlas.mjs')").replace('await voices(c,s,signal,report)',"""s.frames=[{...(s.frames.find(x=>x.line>=0)||s.frames[3]),offset:0}]
 await voices(c,s,signal,report)""").replace('while(offset<meta.seconds)','while(offset<6)').replace('let peak=0','let peak=0')
body=body.replace("import.meta.url","location.origin+'/src/harmonia/sound.mjs'")
body=body.replace('const mix=mixer','if(!legacy)layer.dry.gain.value=layer.wet.gain.value=s.vocal?1:s.calm?3:1.75;const mix=mixer')
body=body.replace("if(!legacy)layer.dry.gain.value=layer.wet.gain.value=s.vocal?1:s.calm?3:1.75","layer.dry.gain.value=layer.wet.gain.value=legacy==='Classic'?trim('classic',meta.id):legacy?playbackGain(s.p?.base||meta.id,'original'):trim('harmonia',meta.id)*(s.vocal?1:s.calm?3:1.75)")
body=body.replace('if(legacy){',"""if(legacy&&s.p){
 const {compose,songDesign}=await import('/src/gaia/score.mjs'),{song,layout}=await import('/src/gaia/lyrics.mjs')
 audio.gaiaChoice=()=>s.p;layer.gaia=s.p
 audio.bank=await audio.loadBank(s.p.base,signal)
 let cycle=null
 if(s.p.language){
  s.vocal=song(meta.seed,s.p.language,s.p.language==='el',songDesign(s.p))
  cycle={score:s.vocal,at:layout.findIndex(f=>f.line>=0)}
 }
 s.frames=[{...compose(s.p,meta.rows,3,meta.seed,'original',cycle),offset:0}]
 await voices(c,s,signal,report)
 }else if(legacy){""").replace("if(!legacy)await extra","if(!legacy||s.p)await extra")
if mode=='atlas':
 body=body.replace("legacy?playbackGain","legacy?trim('atlas',meta.id)*(s.p?.id?.length?.78:1)*playbackGain")
 body=body.replace("if(!legacy||s.p)await extra", """if(legacy&&s.p){
 const buses={},aux={bus(k){if(!buses[k]){const g=c.createGain();g.gain.value=({songs:.94,voices:.86,birds:.64,animals:.76,nature:.85})[k];g.connect(audio.input);buses[k]=g}return buses[k]}}
 const row=frame(s,f,start)
 if(s.p.group==='songs')(await import('/src/gaia/director.mjs')).sing(audio,{...row,clips:s.clips[f.line]},aux)
 else await (await import('/src/gaia/ensemble.mjs')).play(audio,row,s.p,aux,()=>true)
 }else if(!legacy)await extra""")
with chrome() as p:
 p.evaluate("""async()=>{
 const {trim}=await import('/src/genesis/gain.mjs'),{playbackGain}=await import('/src/orchestra/playback-mix.mjs')
 const {EarthAudio}=await import('/src/gaia/player.mjs'),{plan}=await import('/src/harmonia/score.mjs'),{mixer,voices,render,samples,frame,extra,playNote,wav}=await import('/src/harmonia/sound.mjs')
 const short=async(meta,signal,report,legacy)=>{"""+body+"""}
 window.run=async([meta,singer,legacy,long])=>{
 localStorage.setItem('genesis.singer',singer)
 const t=performance.now(),{buffer,stats}=await (long?render:short)(meta,new AbortController().signal,()=>{},legacy)
 window.raw=new Uint8Array(await wav(buffer).arrayBuffer())
 return [raw.length,Math.round(performance.now()-t),stats]}
 window.slice64=i=>{let s='';for(let j=i;j<Math.min(i+600000,raw.length);j+=12000)s+=String.fromCharCode(...raw.subarray(j,Math.min(j+12000,i+600000)));return btoa(s)}
 }""")
 jobs=[(x,'f1','') for x in ids]+[(x,'f1','Classic') for x in ids[:5]]+[(x,'f1','Atlas') for x in ids]
 if mode=='atlas':jobs=jobs[-len(ids):]
 if mode in ('el','en'):jobs=[('gaia-song-'+('zeibekiko' if mode=='el' else 'rock'),'chiaki','')];mode='full'
 if mode=='long':jobs=[(x,y,'') for x in ['gaia-song-zeibekiko','gaia-song-rock'] for y in ['f1','m2','duet']]
 if mode=='hybrid':jobs=[('gaia-song-zeibekiko',v,'') for v in ['hf1','hm2']];mode='long'
 if mode=='full':mode='long'
 for id,v,engine in jobs:
  try:
   n,ms,stats=p.evaluate('x=>run(x)',[dict(id=id,rows=rows,seed=437,q=1,edition=4,seconds=180,program='original'),v,engine,mode=='long'])
   data=b''.join(base64.b64decode(p.evaluate('i=>slice64(i)',i)) for i in range(0,n,600000))
   if mode=='long':
    stem='listening/audio/'+id+'-'+v
    Path(stem+'.wav').write_bytes(data)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',stem+'.wav','-b:a','160k',stem+'.mp3'],check=True)
   r=subprocess.run(['ffmpeg','-hide_banner','-i','pipe:0','-af','loudnorm=print_format=json','-f','null','-'],input=data,capture_output=True)
   loud=json.loads(re.search(rb'{[^{}]*input_i[^{}]*}',r.stderr)[0])
   print(json.dumps([engine or 'Harmonia',id,v,ms,loud['input_i'],loud['input_tp'],stats]),flush=True)
  except Exception as e:print('FAIL',id,str(e)[:240],flush=True)
  if mode=='test':break
print(resource.getrusage(resource.RUSAGE_CHILDREN))
