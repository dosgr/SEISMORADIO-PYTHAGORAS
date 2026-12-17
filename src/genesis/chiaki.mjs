// SPDX-License-Identifier: AGPL-3.0-only
// Vocal: CHiAKi (DiffSinger) 1.8 by Suzukaze Chiaki. See voices/chiaki-1.8/terms.txt
import * as ort from '../gaia/neural/ort.wasm.min.mjs'
ort.env.wasm.numThreads=1
ort.env.wasm.wasmPaths=new URL('../gaia/neural/',import.meta.url).href
ort.env.logLevel='error'
const dir=new URL('voices/chiaki-1.8/',import.meta.url)
let init
async function open(){
 const index=await (await fetch(new URL('manifest.json',dir))).json()
 async function read(name){
  const u=new URL(name,dir),m=index[name]
  const cache=await caches.open('genesis-chiaki-1.8:'+dir.href).catch(()=>null)
  const key=u.href+'?sha='+m.sha256
  const hit=await cache?.match(key)
  const buf=await (hit||await fetch(u,{cache:'no-store'})).arrayBuffer()
  if(buf.byteLength!==m.bytes||Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf)),x=>x.toString(16).padStart(2,'0')).join('')!==m.sha256){await cache?.delete(key);throw Error('Integrity '+name)}
  if(!hit&&cache)await cache.put(key,new Response(buf)).catch(()=>{})
  return buf
 }
 const opts={executionProviders:['wasm'],enableCpuMemArena:false,graphOptimizationLevel:'basic'}
 const load=async file=>ort.InferenceSession.create(await read(file),opts)
 const map=JSON.parse(new TextDecoder().decode(await read('phonemes.json'))),sp=new Float32Array(await read('chiaki.emb'))
 const a=await load('acoustic.onnx'),h=await load('chiaki_vocoder_2026.12.1.onnx')
 return {map,sp,a,h}
}
const en={a:'aa',ɑ:'aa',æ:'ae',ʌ:'ah',ə:'ax',ɚ:'er',ɜ:'er',ɛ:'eh',e:'eh',i:'iy',ɪ:'ih',o:'ow',ɔ:'ao',ʊ:'uh',u:'uw',A:'ey',I:'ay',W:'aw',Y:'oy',Q:'aa',O:'ow',ɡ:'g',ɹ:'r',θ:'th',ð:'dh',ʃ:'sh',ʒ:'zh',ʤ:'jh',ʧ:'ch',ŋ:'ng',j:'y'}
const el={θ:'en/th',ð:'en/dh',ɣ:'es/G',ɡ:'es/g',ʝ:'es/y',ɾ:'es/r',ɲ:'es/nJ',ʎ:'es/L',ɟ:'es/y',ç:'es/h',c:'es/k',j:'es/y',ŋ:'en/ng',v:'en/v',z:'en/z'}
async function sing({syllables,greek,quality}){
 const {map,sp,a,h}=await(init??=open())
 const tok=[],lang=[],dur=[],pitch=[],ten=[],air=[]
 const push=(id,n)=>{if(map[id]===undefined)throw Error('CHiAKi phoneme '+id);tok.push(map[id]);lang.push(id.startsWith('es/')?4:id.startsWith('en/')?3:0);dur.push(n)}
 let last=syllables[0].note,clock=0
 for(const s of syllables){
  const ph=Array.from(s.ipa.replace(/[ ˈˌː]/g,'')),k=ph.findIndex(x=>'aeiouɛɪæʌɑɔəɚɜʊAIWYQO'.includes(x))
  if(k<0)throw Error('Nucleus '+s.ipa)
  clock+=s.beats
  const n=Math.max(ph.length,Math.round(clock*44100/512)-pitch.length)
  const c=Math.min(6,Math.max(1,Math.floor(n*.45/Math.max(1,ph.length-1))))
  ph.forEach((v,j)=>push(greek?el[v]||'es/'+v:v==='h'?'es/h':el[v]&&!en[v]?el[v]:'en/'+(en[v]||v),j===k?n-c*(ph.length-1):c))
  for(let i=0;i<n;i++){
   const ramp=Math.min(1,(i+1)/Math.min(n,6)),t=i*512/44100
   pitch.push(440*2**((last+(s.note-last)*ramp+.15*Math.sin(32*t)*Math.min(1,t*4)-69)/12))
   const nucleus=i>=k*c&&i<n-(ph.length-k-1)*c;ten.push(nucleus?(s.stress?1.95:1.04):.12);air.push(nucleus?-29:-21)
  }
  last=s.note
 }
 const N=pitch.length,vec=new Float32Array(N*384)
 for(let i=0;i<N;i++)vec.set(sp,i*384)
 const I=(x,d=[1,x.length])=>new ort.Tensor('int64',BigInt64Array.from(x,BigInt),d)
 const F=(x,d=[1,N])=>new ort.Tensor('float32',Float32Array.from(x),d)
 const f0=F(pitch),zero=F(new Float32Array(N))
 const {mel}=await a.run({tokens:I(tok),languages:I(lang),durations:I(dur),f0,tension:F(ten),breathiness:F(air),gender:zero,velocity:F(new Float32Array(N).fill(1)),spk_embed:new ort.Tensor('float32',vec,[1,N,384]),depth:F([.3],[]),steps:I([quality>=2?6:3],[])})
 const {waveform}=await h.run({mel,f0})
 const pcm=waveform.data.slice(),gain=.77/pcm.reduce((m,x)=>Math.max(m,Math.abs(x)),.18)
 for(let i=0;i<pcm.length;i++)pcm[i]*=gain*Math.min(1,i/300,(pcm.length-i)/500)
 return pcm
}
onmessage=async({data})=>{try{const pcm=await sing(data);postMessage({pcm,id:data.id,rate:44100},[pcm.buffer])}catch(e){postMessage({id:data.id,error:String(e)})}}
