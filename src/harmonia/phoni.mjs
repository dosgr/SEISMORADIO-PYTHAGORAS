// SPDX-License-Identifier: AGPL-3.0-only
// Durations are in 1/40 s, F0 controls in 1/80 s. No text or audio leaves this worker.
import * as ort from '../gaia/neural/ort.wasm.min.mjs'
ort.env.wasm.numThreads=1
ort.env.wasm.wasmPaths=new URL('../gaia/neural/',import.meta.url).href
ort.env.logLevel='error'
const local=async name=>{
 const response=await fetch(new URL('../gaia/neural/'+name,import.meta.url))
 if(!response.ok)throw Error('Missing '+name)
 return response
}
let session,ids
const voices=new Map()
async function synth({voice,syllables}){
 if(!session){
  ids=await (await local('tokens.json')).json()
  session=await ort.InferenceSession.create(await (await local('score.onnx')).arrayBuffer(),{executionProviders:['wasm'],enableCpuMemArena:false})
 }
 if(!voices.has(voice))voices.set(voice,new Float32Array(await (await local(voice+'.bin')).arrayBuffer()))
 const tokens=[0],ticks=[3],melody=[0,0,0,0,0,0]
 let last=0
 for(const {ipa,note,beats,stress} of syllables){
  const phones=Array.from(ipa),count=Math.max(phones.length+2,Math.round(beats*40))
  const nucleus=phones.findIndex(x=>'aeiouɛɪæʌɑɔəɚɜʊAIWYQO'.includes(x))
  if(nucleus<0)throw Error('Missing syllable nucleus '+ipa)
  const d=phones.map(x=>'sʃfθzɹmnvlð'.includes(x)?3:'kptdbɡ'.includes(x)?2:1)
  while(d.reduce((a,b)=>a+b)>count-2){const m=d.indexOf(Math.max(...d));d[m]--}
  d[nucleus]+=count-d.reduce((a,b)=>a+b)
  const hz=440*2**((note-69)/12)
  let t=0
  phones.forEach((phoneme,i)=>{
   if(ids[phoneme]===undefined)throw Error('Unknown phone '+phoneme)
   tokens.push(ids[phoneme]);ticks.push(d[i])
   for(let j=0;j<2*d[i];j++,t++){
    const ramp=last?Math.min(1,t/(stress?6:4)):1
    const vibrato=Math.sin((.396+.012*Math.sin(note))*t)*Math.min(1,Math.max(0,(t-6)/20))*(stress?.012:.007)-.012*Math.exp(-t/4)
    melody.push(' kptshθfʃ'.includes(phoneme)?0:(hz*ramp+last*(1-ramp))*(1+vibrato))
   }
  })
  last=hz
 }
 tokens.push(0);ticks.push(4);melody.push(...Array(8).fill(0))
 const off=Math.min(509,tokens.length-1)*256
 const floats=a=>new ort.Tensor('float32',Float32Array.from(a),[1,a.length])
 const r=await session.run({input_ids:new ort.Tensor('int64',BigInt64Array.from(tokens,BigInt),[1,tokens.length]),style:floats(voices.get(voice).subarray(off,off+256)),ticks:floats(ticks),melody:floats(melody)})
 const samples=r.waveform.data
 return samples
}
let serial=Promise.resolve()
onmessage=({data})=>{serial=serial.then(async()=>{
 const t=performance.now()
 try{
  const {pcm,rate,contour}=data.voice==="el_solo"?await (await import("./phoni-el.mjs")).greek(ort,local,data):{pcm:await synth(data),rate:24000}
  if(data.hybrid)await (await import('../genesis/iris.mjs')).colour(pcm,rate,contour,data)
  // Swell and release with a soft phrase boundary.
  for(let i=0;i<pcm.length;i++)pcm[i]*=(.91+.14*Math.sin(Math.PI*i/pcm.length))*Math.min(1,i/180,(pcm.length-i)/500)
  postMessage({id:data.id,pcm,rate,contour,ms:performance.now()-t},[pcm.buffer])
 }catch(e){postMessage({id:data.id,error:String(e)})}
})}
