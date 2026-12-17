// SPDX-License-Identifier: AGPL-3.0-only
// Short overlapping grains with normalized correlation, kept off the audio thread.
const recent=new WeakMap()
export function fitVoice(c,b,target,warp){
 const ratio=target/(b.scoredAt||1)
 if(!warp&&Math.abs(ratio-1)<.0001)return b
 const key=[ratio,warp?.v,warp?.end].join("/")
 if(recent.get(b)?.key===key)return recent.get(b).result
 const x=b.getChannelData(0),fs=b.sampleRate,h=Math.round(fs*.022),radius=Math.round(fs*.005)
 const result=c.createBuffer(1,Math.round(warp?warp.end*fs:x.length/ratio),fs),y=result.getChannelData(0)
 for(let t=0;t<y.length;t+=h){
  const p=Math.round(warp?warp.map(t/fs)*fs:t*ratio)
  let best=-2,at=p
  if(t)for(let j=Math.max(0,p-radius);j<=Math.min(p+radius,x.length-h);j+=3){
   let a=0,d=1e-8
   for(let i=0;i<h&&t+i<y.length;i+=9){a+=2*x[j+i]*y[t+i];d+=x[j+i]**2+y[t+i]**2}
   const r=a/d-.02*Math.abs(j-p)/radius
   if(r>best){best=r;at=j}
  }
  for(let i=0;i<h*2&&t+i<y.length;i++){
   const g=t&&i<h?.5-.5*Math.cos(Math.PI*i/h):1
   y[t+i]+=( (x[at+i]||0)-y[t+i])*g
  }
 }
 if(warp)for(let i=0;i<Math.min(y.length,Math.round(fs*.008));i++)y[y.length-1-i]*=i/(fs*.008)
 recent.set(b,{key,result});return result
}
export function retime(s,r,start){
 const prev=s.meta.speed||1,k=prev/r
 if(Math.abs(k-1)<1e-8||start>=s.frames.length)return
 s.originSpeed??=prev
 let t=s.frames[start].offset
 for(let i=start;i<s.frames.length;i++){
  const f=s.frames[i];f.offset=t;f.duration*=k;t+=f.duration
  for(const n of new Set([...f.notes,...(f.raw||[])])){n.time*=k;n.duration*=k}
  for(const b of f.plan){b.bpm/=k;b.duration*=k}
 }
 s.length=t;s.tempo/=k;s.meta.speed=r
}
