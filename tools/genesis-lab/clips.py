from chrome import *
import wave,sys
texts=Path('dev/cases.txt').read_text().splitlines()+['The wind is calling','Moon on the water dance with me']
with chrome() as p:
 p.evaluate("""async()=>{
 const {scan}=await import('/src/harmonia/poesis.mjs'),{personal}=await import('/src/harmonia/personal.mjs'),{route,isIris}=await import('/src/genesis/select.mjs')
 let worker,last
 window.sing=async([singer,text,lang])=>{
 if(!worker||last!==singer){worker?.terminate();worker=new Worker(singer==='chiaki'?'/src/genesis/chiaki.mjs':isIris(singer)?'/src/genesis/worker.mjs':'/src/harmonia/phoni.mjs',{type:'module'});last=singer}
 const q=await personal(text,lang),sy=scan(text,lang,q.lex)
 const part=route({id:1,voice:lang==='el'?'el_solo':'af_heart',words:[],syllables:sy.map((x,i)=>({...x,note:[62,65,67,65,64,62][i%6],beats:i===sy.length-1?.68:x.stress?.42:.32}))},0,singer)
 const t=performance.now(),{pcm,rate}=await new Promise((ok,no)=>{worker.onmessage=e=>e.data.error?no(Error(e.data.error)):ok(e.data);worker.onerror=e=>no(Error(e.message));worker.postMessage(part)})
 let z='',peak=pcm.reduce((a,x)=>Math.max(a,Math.abs(x)),0)
 if(!Number.isFinite(peak)||peak<.0001)throw Error('silence')
 for(const x of pcm){let v=Math.round(29000*x/peak);z+=String.fromCharCode(v&255,(v>>8)&255)}
 return [btoa(z),rate,sy.map(x=>x.ipa),performance.now()-t]}}
 """)
 for k in sys.argv[1:]:
  for i,s in enumerate(texts):
   if os.getenv('SHORT') and i not in (0,17):continue
   f=Path(f'listening/audio/{k}-{i:02}')
   try:
    a,r,ph,ms=p.evaluate('x=>sing(x)',['' if k=='auto' else k,s,'el' if i<17 else 'en'])
    with wave.open(str(f)+'.wav','wb') as w:w.setparams((1,2,r,0,'NONE',''));w.writeframes(base64.b64decode(a))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(f)+'.wav','-b:a','96k',str(f)+'.mp3'],check=True)
    print(json.dumps([k,i,s,ph,round(ms,2)],ensure_ascii=False),flush=True)
   except Exception as e:print(k,i,str(e)[:135],flush=True)
