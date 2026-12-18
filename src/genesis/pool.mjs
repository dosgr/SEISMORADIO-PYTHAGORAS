// SPDX-License-Identifier: AGPL-3.0-only
// One idle model at most. Keep exclusive ownership of ports until every reply arrives.
let idle,timer
function evict(){clearTimeout(timer);idle?.w.terminate();idle=null}
globalThis.addEventListener?.('pagehide',()=>{evict();pcm.clear();bytes=0})
const pcm=new Map()
let bytes=0
export function flushVoice(){evict();pcm.clear();bytes=0}
export function lease(url){
 const key=url.href
 let w
 if(idle?.key===key){w=idle.w;idle=null}
 evict()

 let ended=false,task,ok,err
 function release(cache){
  if(ended)return
  ended=true;if(!w)return;w.onmessage=w.onerror=null
  if(cache&&!task){evict();idle={key,w};timer=setTimeout(evict,90000)}
  else w.terminate()
 }
 const receive=e=>{
  const v=e.data
  if(task&&!v.error&&v.pcm?.byteLength&&v.pcm.byteLength<=4e6&&!pcm.has(task)){
   pcm.set(task,{...v,pcm:v.pcm.slice()});bytes+=v.pcm.byteLength
   while(bytes>16e6){const k=pcm.keys().next().value;bytes-=pcm.get(k).pcm.byteLength;pcm.delete(k)}
  }
  task=null;ok?.(e)
 }

 return {set onmessage(x){ok=x},set onerror(x){err=x},terminate(){release(false)},park(){release(true)},postMessage(v){
  if(ended)throw Error('Closed')
  const k=key+JSON.stringify({...v,id:undefined})
  if(pcm.has(k)){const data=pcm.get(k);queueMicrotask(()=>{if(!ended)ok?.({data:{...data,id:v.id,pcm:data.pcm.slice()}})});return}
  if(!w)w=new Worker(url,{type:'module'})
  w.onmessage=receive;w.onerror=e=>{release(false);err?.(e)}
  task=k;w.postMessage(v)
 }}
}
