// SPDX-License-Identifier: AGPL-3.0-only
import {iris} from './iris.mjs'
onmessage=async({data})=>{
 try{
  const {pcm,rate}=await iris(data)
  postMessage({id:data.id,pcm,rate},[pcm.buffer])
 }catch(e){postMessage({id:data.id,error:String(e)})}
}
