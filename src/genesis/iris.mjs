// SPDX-License-Identifier: AGPL-3.0-only
// VocalSet (Wilkins et al., DOI 10.5281/zenodo.1193957), CC BY 4.0
const root=new URL('./voices/1/',import.meta.url)
let manifest
const banks=new Map()
async function load(id){
 if(!/^[fm][12]$/.test(id))throw Error('voice')
 manifest??=await (await fetch(new URL('models.json',root),{cache:'no-cache'})).json()
 if(!banks.has(id)){
  const url=new URL(id+'.bin',root)
  const cache=await globalThis.caches?.open('iris-1:'+root.href).catch(()=>null)
  const hit=await cache?.match(url)
  const buf=await (hit||await fetch(url)).arrayBuffer()
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf)),x=>x.toString(16).padStart(2,'0')).join('')
  if(digest!==manifest[id].sha256||buf.byteLength!==6048){await cache?.delete(url);throw Error('SHA256 '+id)}
  if(!hit&&cache)await cache.put(url,new Response(buf)).catch(()=>{})
  banks.set(id,new Float32Array(buf))
 }
 return banks.get(id)
}
function amplitudes(w,f,v){
 const h=Array.from({length:48},(_,i)=>Math.tanh(w[288+i]+w[i]*Math.log2(f/260)+w[(v+1)*48+i]))
 return Array.from({length:24},(_,j)=>10**(1.5*(Math.min(1,h.reduce((a,x,i)=>a+x*w[336+24*i+j],w[1488+j]))-1)))
}
export async function iris({bank,syllables,quality=1}){
 const w=await load(bank),rate=24000
 const pcm=new Float32Array(Math.round(rate*syllables.reduce((a,x)=>a+x.beats,0))+960)
 let at=240,phase=0,seed=311,prev=0
 for(const {ipa,note,beats,stress} of syllables){
  const ph=Array.from(ipa.replace(/[ ˈˌ]/g,'')),groups=['aɑæʌIW','eɛəɚɜA','iɪ','oɔQOY','uʊ']
  const k=ph.findIndex(c=>groups.some(g=>g.includes(c))),v=groups.findIndex(g=>g.includes(ph[k]))
  if(k<0)throw Error('phoneme '+ipa)
  const f=440*2**((note-69)/12),amps=amplitudes(w,f,v),n=Math.round(beats*rate),width=Math.min(1520,Math.floor(.42*n/Math.max(1,ph.length-1)))
  const H=Math.min([10,17,24,24][quality]||17,Math.floor(10900/f))
  for(let i=0;i<n;i++){
   const t=i/rate,env=Math.min(1,i/175,(n-i)/320)
   phase+=2*Math.PI/rate*(f+((prev||f*.98)-f)*Math.exp(-t*48))*(1+.012*Math.sin(33*t)*Math.min(1,t*3))
   const q=i<width*k?Math.floor(i/width):i>=n-width*(ph.length-k-1)?ph.length-Math.ceil((n-i)/width):k
   let x=0
   if(q===k){
    const c=2*Math.cos(phase);let a=0,b=Math.sin(phase)
    for(let j=0;j<H;j++){x+=b*amps[j];const y=c*b-a;a=b;b=y}
   }else{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const z=seed/2147483648-1,ch=ph[q]
    x='mnlɲʎrɾɹ'.includes(ch)?.31*Math.sin(phase):'pktbdɡ'.includes(ch)?.48*z*Math.exp(-Math.abs(i%width-width*.55)/160):.24*z+('vðɣzʝ'.includes(ch)?.16*Math.sin(phase):0)
   }
   pcm[at++]=x*env*(stress?1:.86)
  }
  prev=f
 }
 const peak=pcm.reduce((z,x)=>Math.max(z,Math.abs(x)),.001)
 for(let i=0;i<pcm.length;i++)pcm[i]*=.78/peak
 return {pcm,rate}
}
// Blend a contour-locked harmonic layer only at the vowel nuclei.
// The carrier supplies consonants, timing and transitions.
export async function colour(pcm,rate,contour,{hybrid,syllables}){
 const w=await load(hybrid)
 let start=0,phase=0
 for(const [i,s] of syllables.entries()){
  const f=440*2**((s.note-69)/12)
  const v=['aɑæʌIW','eɛəɚɜA','iɪ','oɔQOY','uʊ'].findIndex(g=>[...s.ipa].some(c=>g.includes(c)))
  const amps=amplitudes(w,f,Math.max(0,v)),a=contour?.[i].sample??Math.round((start+.065)*rate)
  start+=s.beats
  const b=Math.min(pcm.length,contour?.[i+1]?.sample??Math.round(start*rate),a+Math.round(.8*s.beats*rate))
  let p=0
  for(let j=a;j<b;j++)p+=pcm[j]**2
  const scale=Math.min(1.6,Math.sqrt(2*p/Math.max(1,b-a)/(amps.reduce((t,y)=>t+y*y,0)+1e-8)))
  for(let j=a;j<b;j++){
   const t=(j-a)/rate
   phase+=2*Math.PI*f*(1+.009*Math.sin(t*32)*Math.min(1,t*5))/rate
   let x=0
   for(let h=0;h<24&&(h+1)*f<rate*.47;h++)x+=amps[h]*Math.sin(phase*(h+1))
   const fade=Math.min(1,t*28,(b-j)/(rate*.05))
   pcm[j]=pcm[j]*(1-.13*fade)+.39*fade*scale*x
  }
 }
 const gain=.93/pcm.reduce((a,x)=>Math.max(a,Math.abs(x)),.93)
 for(let i=0;i<pcm.length;i++)pcm[i]*=gain
}
