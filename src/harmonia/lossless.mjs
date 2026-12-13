// SPDX-License-Identifier: AGPL-3.0-only
// FLAC, RFC 9639, fixed predictor order one. Xiph Ogg mapping 1.0.
const text=s=>[...new TextEncoder().encode(s)]
const le=n=>[n&255,n>>>8&255,n>>>16&255,n>>>24]
const table=(bits,poly)=>Uint32Array.from({length:256},(_,i)=>{
 let r=i<<24
 for(let b=0;b<8;b++)r=(r<<1)^(r<0?poly<<(32-bits):0)
 return r>>>(32-bits)
})
const t8=table(8,7),t16=table(16,0x8005),t32=table(32,0x04c11db7)
function page(body,n,samples,flags){
 const len=body.length,count=Math.floor(len/255)+1,data=new Uint8Array(27+count+len)
 data.set([...text('OggS'),0,flags,...le(samples),0,0,0,0,71,65,73,65,...le(n),0,0,0,0,count])
 data.fill(255,27,26+count);data[26+count]=len%255;data.set(body,27+count)
 let r=0
 for(const x of data)r=(r<<8)^t32[(r>>>24)^x]
 data.set(le(r),22)
 return data
}
function frame(channels,i,n,index){
 const bytes=new Uint8Array(32768)
 let pos=0
 const put=(x,k)=>{
  while(k>0){
   const b=pos&7,l=Math.min(k,8-b)
   bytes[pos>>>3]|=((x>>>(k-l))&((1<<l)-1))<<(8-b-l)
   pos+=l;k-=l
  }
 }
 put(0xfff8,16);put(0x7018,16)
 if(index<128)put(index,8)
 else{
  if(index<2048)put(192|(index>>>6),8)
  else{put(224|(index>>>12),8);put(128|((index>>>6)&63),8)}
  put(128|(index&63),8)
 }
 put(n-1,16)
 let crc=0
 for(let j=0;j<pos/8;j++)crc=t8[crc^bytes[j]]
 put(crc,8)
 for(const data of channels){
  const values=Int16Array.from(data.subarray(i,i+n),x=>Math.round(x*32767))
  const codes=new Uint32Array(n)
  let sum=0
  for(let j=1;j<n;j++){
   const d=values[j]-values[j-1]
   codes[j]=(d<<1)^(d>>31);sum+=codes[j]
  }
  const k=Math.max(0,Math.floor(Math.log2(sum/n+1)))
  if(k>13||n<2){
   put(2,8);for(const v of values)put(v,16)
  }else{
   put(18,8);put(values[0],16);put(0,6);put(k,4)
   for(let j=1;j<n;j++){pos+=codes[j]>>>k;put(1,1);put(codes[j],k)}
  }
 }
 pos=(pos+7)&~7
 crc=0
 for(let j=0;j<pos/8;j++)crc=((crc<<8)&65535)^t16[(crc>>>8)^bytes[j]]
 put(crc,16)
 return bytes.slice(0,pos/8)
}
self.onmessage=({data:{left,right,rate,format}})=>{
 const ogg=format==='OGG',chunks=[],block=4096
 const emit=(bytes,samples=0,end=false)=>chunks.push(ogg?page(bytes,chunks.length,samples,end?4:chunks.length?0:2):Uint8Array.from(bytes))
 emit([...(ogg?[127,...text('FLAC'),1,0,0,1]:[]),...text('fLaC'),0,0,0,34,16,0,16,0,0,0,0,0,0,0,...le(rate*4096+(1<<9)+(15<<4)).reverse(),...le(left.length).reverse(),...Array(16).fill(0)])
 const vendor=text('SEISMORADIO PYTHAGORAS ∞ — GAIA HARMONIA')
 const comment=text('COMMENT=Original platform created by Lykourgos Kekempanos (Λυκ) https://pythagoras.dos.gr/')
 const body=[...le(vendor.length),...vendor,...le(1),...le(comment.length),...comment]
 emit([132,0,body.length>>8,body.length&255,...body])
 for(let i=0;i<left.length;i+=block){
  const n=Math.min(block,left.length-i)
  emit(frame([left,right],i,n,i/block),i+n,i+n===left.length)
 }
 postMessage(new Blob(chunks,{type:ogg?'audio/ogg':'audio/flac'}))
}
