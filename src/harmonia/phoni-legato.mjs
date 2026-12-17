// SPDX-License-Identifier: AGPL-3.0-only
// Pitch-synchronous overlap-add. Leave noise, breaths and unvoiced consonants in place.
export function legato(x,rate,contour,warp=1){
 const y=new Float32Array(x.length),w=new Float32Array(x.length)
 const hop=Math.round(rate*.006),lo=Math.floor(rate/420),hi=Math.ceil(rate/115)
 const frames=[]
 for(let center=0;center<x.length;center+=hop){
  let best=0,period=0
  for(let lag=lo;lag<=hi;lag++){
   let ab=0,power=1e-8
   const start=Math.max(0,center-hop-(lag>>1)),end=Math.min(x.length-lag,start+2*hop)
   for(let j=start;j<end;j+=2){
    const a=x[j],b=x[j+lag]
    ab+=2*a*b;power+=a*a+b*b
   }
   const r=ab/power-.00058*lag
   if(r>best){best=r;period=lag}
  }
  frames.push({period,confidence:Math.min(1,Math.max(0,(best-.42)/.28))})
 }
 let cursor=0,last=-1,idx=0
 while(cursor<x.length){
  const at=Math.round(cursor),frame=frames[Math.min(frames.length-1,Math.floor(at/hop))]
  const p=frame.period||hop
  while(idx+1<contour.length&&contour[idx+1].sample<=at)idx++
  const progress=(at-contour[idx].sample)/rate,prev=contour[Math.max(0,idx-1)]
  const pitch=contour[idx].note+(prev.note-contour[idx].note)*Math.max(0,1-progress/(contour[idx].stress?.085:.056))**2
  const vibrato=(contour[idx].stress?.19:.115)*Math.sin(cursor/rate*2*Math.PI*(5.15+.18*Math.sin(idx)))*Math.min(1,Math.max(0,(progress-.075)*6))
  const step=rate/(440*2**((pitch+vibrato-69)/12))
  let mark=at
  if(frame.confidence>0){
   if(last>=0){
    mark=last+Math.round((at-last)/p)*p
    let best=-Infinity,delta=0
    const radius=Math.round(p*.15)
    for(let d=-radius;d<=radius;d++){
     let cross=0,e=1e-7
     for(let k=-p;k<=p;k+=3){
      const a=x[last+k]||0,b=x[mark+k+d]||0
      cross+=2*a*b;e+=a*a+b*b
     }
     const score=cross/e-.04*Math.abs(d)/radius
     if(score>best){best=score;delta=d}
    }
    mark+=delta
   }
   last=mark
  }else last=-1
  const width=Math.max(p,Math.ceil(step))
  for(let k=-width;k<=width;k++){
   const j=at+k
   if(j<0||j>=x.length)continue
   const h=.5+.5*Math.cos(Math.PI*k/width)
   y[j]+=h*(frame.confidence*(x[mark+Math.round(warp*k)]||0)+(1-frame.confidence)*x[j]);w[j]+=h
  }
  cursor+=step
 }
 for(let i=0;i<y.length;i++)y[i]/=w[i]||1
 return y
}
