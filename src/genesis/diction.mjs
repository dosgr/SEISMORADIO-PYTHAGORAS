// SPDX-License-Identifier: AGPL-3.0-only
const letters='αβγδεζηθικλμνξοπρστυφχψω',names='άλφα βήτα γάμα δέλτα έψιλον ζήτα ήτα θήτα γιώτα κάπα λάμδα μι νι ξι όμικρον πι ρο σίγμα ταυ ύψιλον φι χι ψι ωμέγα'.split(' ')
const digits='μηδέν ένα δύο τρία τέσσερα πέντε έξι επτά οκτώ εννέα'.split(' ')
const plain=w=>w.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ς','σ')
export function spoken(text){
 let last=''
 return text.normalize('NFC').replace(/\d/g,d=>' '+digits[d]+' ').replace(/([μστδκν])['’]\s*(?=\p{L})/giu,'$1').replace(/(?:[Α-Ω]\.){2,}|\p{L}+/gu,w=>{
  const z=plain(w.replaceAll('.','')),explicit=last==='γραμμα';last=z
  if(!/^[α-ω]+$/u.test(z))return w
  if(w.includes('.')||z.length===1&&(explicit||!/[αεηιουω]/.test(z))||w===w.toUpperCase()&&!/[αεηιουω]/.test(z))return ' '+[...z].map(c=>names[letters.indexOf(c)]).join(' ')+' '
  return w
 })
}
export function single(w){
 if(w.length!==1)return ''
 const x='aeiioio'['αεηιουω'.indexOf(plain(w))]
 return x?((w!==plain(w)?'ˈ':'')+x):''
}
export function fallback(w){
 const raw=plain(w),map='a v ɣ ð e z i θ i k l m n ks o p r s t i f x ps o'.split(' ')
 let s=''
 for(let i=0;i<raw.length;i++){
  const p=raw.slice(i,i+2),g=!/[ϊϋΐΰ]/.test(w[i+1])&&({αι:'e',οι:'i',ει:'i',ου:'u',υι:'i',μπ:'b',ντ:'d',γκ:'ɡ',γγ:'ŋɡ',τσ:'ts',τζ:'dz',αυ:'a',ευ:'e'})[p]
  const x=g||map[letters.indexOf(raw[i])]||''
  if(/[άέήίόύώΐΰ]/.test(w.slice(i,i+(g?2:1))))s+='ˈ'
  s+=x
  if(g){if(['αυ','ευ'].includes(p))s+=!raw[i+2]||/[θκξπστφχψ]/.test(raw[i+2])?'f':'v';i++}
 }
 return s
}
