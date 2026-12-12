// SPDX-License-Identifier: AGPL-3.0-only
// Only GAIA's own three parts. Decoded samples are not inserted into a legacy bank.
import {resonators} from '../orchestra/orchestra-catalog.mjs'
import {design} from './score.mjs'
export async function bank(context,profile,signal){
 const fetchOK=async url=>{
  const r=await fetch(url,{signal})
  if(!r.ok)throw Error('Missing GAIA asset '+url.pathname)
  return r
 }
 const sources=await Promise.all(['lab-bank','bank'].map(async name=>{
  const url=new URL('../../assets/'+name+'/',import.meta.url)
  return {url,index:await (await fetchOK(new URL('index.json',url))).json()}
 }))
 const out=new Map(),jobs=[]
 for(const id of new Set(design(profile).parts)){
  if(Object.hasOwn(resonators,id))continue
  const source=sources.find(s=>s.index[id]?.length)
  if(!source)throw Error('Missing instrument '+id)
  const samples=source.index[id].map(s=>({...s}))
  out.set(id,samples)
  for(const sample of samples)jobs.push(async()=>{
   const r=await fetchOK(new URL(sample.file,source.url))
   sample.buffer=await context.decodeAudioData(await r.arrayBuffer())
  })
 }
 async function load(){while(jobs.length&&!signal.aborted)await jobs.pop()()}
 await Promise.all([load(),load(),load()])
 return out
}
