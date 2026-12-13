// SPDX-License-Identifier: AGPL-3.0-only
// Dynamically linked LAME (LGPL-3.0). See ../../vendor/lame/NOTICE.txt
import {Mp3Encoder} from '../../vendor/lame/lamejs.js'
self.onmessage=({data:{left,right,rate}})=>{
 const encoder=new Mp3Encoder(2,rate,128),chunks=[]
 const pcm=x=>Int16Array.from(x,n=>Math.max(-32767,Math.min(32767,Math.round(n*32767))))
 for(let i=0;i<left.length;i+=1152){
  const block=encoder.encodeBuffer(pcm(left.subarray(i,i+1152)),pcm(right.subarray(i,i+1152)))
  if(block.length)chunks.push(block)
 }
 chunks.push(encoder.flush())
 postMessage(new Blob(chunks,{type:'audio/mpeg'}))
}
