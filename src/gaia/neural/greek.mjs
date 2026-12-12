// SPDX-License-Identifier: AGPL-3.0-only
// Experimental Greek solo. Neural duration expansion and pitch-synchronous resynthesis.
import {legato} from './legato.mjs'
let model,dict,phones
export async function greek(ort,local,{words,syllables}){
 if(!model){
  dict=await (await local('el-lexicon.json')).json()
  phones=await (await local('el-phones.json')).json()
  model=await ort.InferenceSession.create(await (await local('greek.onnx')).arrayBuffer(),{executionProviders:['wasm'],enableCpuMemArena:false})
 }
 const text=words.map(w=>{if(!dict[w])throw Error('Missing pronunciation');return dict[w]}).join(' ')+'.'
 const ids=[1,0],vowels=[]
 Array.from(text).forEach((ch,i)=>{
  if('aeiou'.includes(ch)&&!/^iˈ[ae]/.test(text.slice(i)))vowels.push(ids.length)
  if(phones[ch]===undefined)throw Error('Missing Greek phone '+ch)
  ids.push(phones[ch],0)
 })
 if(vowels.length!==6||syllables.length!==6)throw Error('Incorrect syllabification '+text)
 ids.push(2)
 const n=ids.length,groups=new Float32Array(6*n),spread=new Float32Array(6*n)
 vowels.forEach((v,i)=>{
  for(let j=v;j<(vowels[i+1]??n);j++)groups[j*6+i]=1
  spread[n*i+v]=.85;spread[n*i+v+1]=.15
 })
 const t=(a,s=[a.length])=>new ort.Tensor('int64',BigInt64Array.from(a,BigInt),s)
 const f=(a,s=[a.length])=>new ort.Tensor('float32',Float32Array.from(a),s)
 const {output,w_ceil}=await model.run({input:t(ids,[1,n]),input_lengths:t([n]),scales:f([.35,1,.25]),groups:f(groups,[n,6]),distribute:f(spread,[6,n]),beats:f(syllables.map(s=>Math.round(s.beats*22050/256)),[1,1,6])})
 const contour=vowels.map((v,i)=>({sample:w_ceil.data.subarray(0,v).reduce((a,b)=>a+b,0)*256,note:syllables[i].note}))
 return {pcm:legato(output.data,22050,contour),rate:22050,contour}
}
