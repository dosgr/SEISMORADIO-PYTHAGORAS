// SPDX-License-Identifier: AGPL-3.0-only
// tempo in beat subdivisions per minute, beat grouping, scale, motif, harmonic path,
// melody, comping, bass, groove, vocal articulation and vocal arrangement.
export const charts=[
 '146 2222 hij 02432120 03403640 bouzouki guitar bass K.h.S.h. 102 solo',
 '132 322 dor 02354210 05342030 violin piano cello K..h.S. 97 solo',
 '156 2222 phr 01243210 01034010 tzouras baglamas guitar K.h.S..h 92 solo',
 '158 2223 har 04312010 03045410 bouzouki piano bass K.S.K.S.h 107 solo',
 '142 2222 aeo 04235420 04350340 baglamas guitar bass K.S.KhS. 100 solo',
 '149 322 mix 03456542 00340340 clarinet laouto cello K..S.Kh 98 solo',
 '137 33 ion 23465420 03450340 violin santouri laouto K.hS.h 96 solo',
 '150 2222 dor 04565434 06030640 violin laouto bass KhKhShKh 91 solo',
 '180 2322 phr 01234321 01060140 violin flogera laouto K.S..K.Sh 90 solo',
 '98 32 dor 04310230 00030300 clarinet strings cello K..h. 114 solo',
 '108 33 aeo 02576420 05340540 piano harp cello K..s.. 110 solo',
 '90 1111 ion 02456420 04530534 pluck piano bass KhShKhSh 95 pop',
 '96 1111 mix 00465420 06340634 guitar piano bass K.S.KKSh 93 rock',
 '88 1111 phr 00431010 01630164 guitar pluck bass KhShKKSh 88 rock',
 '138 223 lyd 02564130 02360514 guitar orbit bass KhS.KhS 100 duo',
 '94 1111 har 01004543 06510654 guitar strings bass KKhSKKhSKKhSKKhS 88 rock',
 '183 2222 aeo 02467542 05340564 guitar horn bass KKhSKKhSKKhSKKhS 95 epic',
 '154 2222 har 04675431 05033410 violin guitar cello KhShKKSh 105 epic',
 '204 3333 mix 02343020 000033004300 guitar piano bass K.hS.hK.hS.h 102 blues',
 '92 1111 dor 13562430 14251420 clarinet piano bass h.hs.hhsh.hh 92 jazz',
 '110 33 har 04765420 03410540 violin strings cello ...... 114 opera',
 '116 33 ion 02467531 04351430 violin harp cello ...... 108 duo',
 '70 1111 aeo 02576432 05360536 horn strings cello K...s... 110 epic',
 '142 2222 dor 00456742 03650364 horn violin cello K..SKK.S 105 epic',
 '63 1111 lyd 02475742 02050235 glass orbit strings ........ 115 calm',
 '95 1111 phr 01436420 06010461 pluck glass bass KhKhKhKh 87 pop',
 '152 332 mix 04253642 06340360 flogera kalimba laouto K.hS.hKh 99 duo'
]
export function chart(i){
 const [bpm,meter,scale,motif,path,solo,keys,bass,groove,accent,cast]=charts[i].split(' ')
 const parts=[solo,keys,bass]
 if(groove.includes('K')||groove.includes('h'))parts.push('drums')
 return {bpm:+bpm,groups:[...meter].map(Number),scale,motif:[...motif].map(Number),path:[...path].map(Number),parts,groove,accent:+accent/100,cast,drive:[12,13,14,15,16,17].includes(i),style:i}
}
export function arrange(d,add,root,degree,pos,bar,section,level,program){
 const gain=level*(section==='intro'?.62:section==='bridge'?.7:section==='refrain'?1.06:.92)
 const step=bar/d.groove.length
 if(program!=='sleep')for(const [i,hit]of [...d.groove].entries()){
  if(hit==='.'||section==='finale'&&i>1)continue
  add('drums','rhythm',({K:36,S:39,s:39,h:42})[hit],pos+i*step,Math.min(.32,step),({K:71,S:58,s:32,h:34})[hit]*gain,.05)
 }
 if(d.drive){
  const n=d.style===15||d.style===16?8:d.style===14?7:4
  for(let i=0;i<n;i++){
   const t=pos+i*bar/n,len=.72*bar/n
   add('guitar','riff',degree(root)-12,t,len,57*gain,-.38)
   if(!(i%2))add('guitar','riff',degree(root+4)-12,t,len,49*gain,.38)
  }
 }else if(d.style===19||d.style===18){
  for(let i=1;i<4;i++)add('bass','walk',degree(root+[0,2,4,5][i])-12,pos+i*bar/4,bar*.22,49*gain,-.1)
  add('piano','harmony',degree(root+6),pos+bar/3,bar*.32,41*gain,.15)
 }else if(d.style<10){
  const t=pos+bar*.75
  add(d.parts[0],'ornament',degree(root+3),t-.059,.055,43*gain,-.18)
  add(d.parts[0],'ornament',degree(root+4),t,bar*.19,49*gain,-.18)
 }else if(d.cast==='epic'||d.cast==='opera'){
  add(d.parts[1],'harmony',degree(root+4),pos,bar*.94,47*gain,.44)
 }
}
