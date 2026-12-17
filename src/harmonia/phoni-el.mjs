// SPDX-License-Identifier: AGPL-3.0-only
// Experimental Greek solo. Neural duration expansion and pitch-synchronous resynthesis.
import {legato} from './phoni-legato.mjs'
let model,dict,phones
export async function greek(ort,local,{words,syllables,hybrid}){
 const k=syllables.length
 if(!model){

  phones=await (await local('el-phones.json')).json()
  const bytes=new Uint8Array(await (await local('greek.onnx')).arrayBuffer())
  // Only the three fixed dim_values of the duration adapter. Original weights untouched.

  for(const off of [62863325+24,62863352+23,62863383+26]){
   if(bytes[off-1]!==8||bytes[off]!==6)throw Error('Greek graph version '+off)
   bytes[off-1]=0x12;bytes[off]=0
  }
  model=await ort.InferenceSession.create(bytes,{executionProviders:['wasm'],enableCpuMemArena:false})
 }
 const text=syllables.map(x=>x.ipa).join('')+'.'
 const ids=[1,0],vowels=[]
 Array.from(text).forEach((ch,i)=>{
  if('aeiou'.includes(ch))vowels.push(ids.length)
  if(phones[ch]===undefined)throw Error('Missing Greek phone '+ch)
  ids.push(phones[ch],0)
 })
 if(vowels.length!==k)throw Error('Incorrect syllabification '+text)
 ids.push(2)
 const n=ids.length,groups=new Float32Array(k*n),spread=new Float32Array(k*n)
 vowels.forEach((v,i)=>{
  for(let j=v;j<(vowels[i+1]??n);j++)groups[j*k+i]=1
  spread[n*i+v]=.85;spread[n*i+v+1]=.15
 })
 const t=(a,s=[a.length])=>new ort.Tensor('int64',BigInt64Array.from(a,BigInt),s)
 const f=(a,s=[a.length])=>new ort.Tensor('float32',Float32Array.from(a),s)
 const {output,w_ceil}=await model.run({input:t(ids,[1,n]),input_lengths:t([n]),scales:f([.35,1,.25]),groups:f(groups,[n,k]),distribute:f(spread,[k,n]),beats:f(syllables.map(s=>Math.round(s.beats*22050/256)),[1,1,k])})
 const contour=vowels.map((v,i)=>({sample:w_ceil.data.subarray(0,v).reduce((a,b)=>a+b,0)*256,note:syllables[i].note,stress:syllables[i].stress}))
 return {pcm:legato(output.data,22050,contour,hybrid==="m2"?.84:1),rate:22050,contour}
}
