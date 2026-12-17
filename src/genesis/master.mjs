// SPDX-License-Identifier: AGPL-3.0-only
// BS.1770 K weighting, overlapping 400 ms windows, absolute then relative gate.
export function integrated(buffer){
 const fs=buffer.sampleRate,stride=Math.round(fs/10),bins=new Float64Array(Math.ceil(buffer.length/stride))
 for(let i=0;i<buffer.numberOfChannels;i++){
  const x=buffer.getChannelData(i)
  let k=Math.tan(Math.PI*1681.974450955533/fs),q=.7071752369554196,d=1+k/q+k*k,H=10**(3.999843853973347/20),B=H**.4996667741545416
  const b0=(H+B*k/q+k*k)/d,b1=2*(k*k-H)/d,b2=(H-B*k/q+k*k)/d,a1=2*(k*k-1)/d,a2=(1-k/q+k*k)/d
  k=Math.tan(Math.PI*38.13547087602444/fs);q=.5003270373238773;d=1+k/q+k*k
  const c1=2*(k*k-1)/d,c2=(1-k/q+k*k)/d
  let u=0,v=0,w=0,z=0
  for(let j=0;j<x.length;j++){
   const h=x[j]*b0+u;u=x[j]*b1-h*a1+v;v=x[j]*b2-h*a2
   const y=h+w;w=-2*h-c1*y+z;z=h-c2*y
   bins[Math.floor(j/stride)]+=y*y
  }
 }
 const blocks=[]
 for(let i=3;i<bins.length&&stride*(i+1)<=buffer.length;i++){
  const m=(bins[i]+bins[i-1]+bins[i-2]+bins[i-3])/(stride*4)
  if(m>1.1725e-7)blocks.push(m)
 }
 if(!blocks.length)return -Infinity
 const avg=x=>x.reduce((s,n)=>s+n,0)/x.length,gate=avg(blocks)/10
 return -.691+10*Math.log10(avg(blocks.filter(m=>m>gate)))
}
export function normalize(b){
 const l=b.getChannelData(0),r=b.getChannelData(1),meter=integrated(b)
 if(!Number.isFinite(meter))return
 const gain=10**(Math.max(-15,Math.min(15,-18-meter))/20)
 let env=0
 for(let i=0;i<l.length;i++){
  env=Math.max(Math.abs(l[i]),Math.abs(r[i]),env*.99955)
  const g=Math.min(gain,.74/(.00001+env))
  l[i]*=g;r[i]*=g
 }
 return meter
}
