// SPDX-License-Identifier: AGPL-3.0-only
export const get=(k,d='')=>{try{return localStorage.getItem('genesis.'+k)??d}catch{return d}}
export const ratio=v=>2**(Math.max(-4,Math.min(8,v))/(v>0?8:16))
export const speed=()=>ratio(Number(get('tempo','4'))||0)
export function route(part,index=0,singer=get('singer'),quality=1){
 if(!singer)return part
 if(singer==='chiaki')return {...part,greek:part.voice==='el_solo',quality,syllables:part.syllables.map(s=>({...s,note:s.note+(part.voice[1]==='m'?12:0)}))}
 if(['hf1','hm2'].includes(singer)){
  const source=part.voice==='el_solo'?route(part,index,singer.slice(1),quality):route(part,index,singer==='hf1'?'af_heart':'am_michael',quality)
  return {...source,hybrid:singer.slice(1)}
 }
 if(['af_heart','am_michael','bf_emma','bm_george'].includes(singer)){const d=(part.voice[1]==='m'?12:0)-(singer[1]==='m'?12:0);return {...part,voice:singer,syllables:part.syllables.map(x=>({...x,note:x.note+d,ipa:x.ipa.replaceAll('ɣ','ɡ').replaceAll('ʝ','j').replaceAll('ɾ','ɹ').replaceAll('ɲ','nj').replaceAll('ʎ','lj').replaceAll('ɟ','ɡ').replaceAll('ç','h')}))}}
 const ids=singer==='duet'?['f1','m1']:singer==='choir'?['f1','m1','f2','m2']:[singer]
 const bank=ids[index%ids.length]
 const delta=(part.voice[1]==='m'?12:0)-(bank[0]==='m'?12:0)
 return {...part,quality,bank,syllables:part.syllables.map(x=>({...x,note:x.note+delta}))}
}
export function cast(parts,quality,singer=get('singer')){
 const count=singer==='duet'?2:singer==='choir'?4:singer?1:parts.length
 return Array.from({length:count},(_,i)=>{
 const p=route(parts[i%parts.length],i,singer,quality)
 return i<parts.length||i<2?p:{...p,syllables:p.syllables.map(x=>({...x,note:x.note-5}))}
 })
}
export function adjust(p,r){
 if(r===1)return p
 return {...p,duration:p.duration/r,notes:p.notes.map(n=>({...n,time:n.time/r,duration:n.duration/r})),plan:p.plan?.map(b=>({...b,bpm:b.bpm*r,duration:b.duration/r}))}
}
export function isIris(s){return /^(f1|f2|m1|m2|duet|choir)$/.test(s)}
