// SPDX-License-Identifier: AGPL-3.0-only
// Original half-lines. Each unit contains three syllables and their phone timing boundaries.
import {carol,winterLex} from '../genesis/carols.mjs'
import {scan} from '../harmonia/poesis.mjs'
const banks={
 en:[
 ['The old stones|ðɪ ˈOld stOnz','The white sails|ðə wIt sAlz','The blue hills|ðə blu hɪlz','Our two hands|ɑɹ tu hændz'],
 ['hold the light|hOld ðə lIt','touch the sky|tʌʧ ðə skI','feel the tide|fil ðə tId','catch the rain|kæʧ ðə ɹAn'],
 ['I can hear|I kən hɪɹ','I still hear|I stɪl hɪɹ','We can hear|wi kən hɪɹ','Do you hear|du ju hɪɹ'],
 ['a new song|ə nu sɔŋ','your soft voice|jɔɹ sɔft vYs','the earth sing|ði ɜɹθ sɪŋ','the sea call|ðə si kɔl'],
 ['Take me home|tAk mi hOm','Carry me|kæ ɹi mi','Sing to me|sɪŋ tu mi','Lead me back|lid mi bæk'],
 ['through the night|θɹu ðə nIt','past the bay|pæst ðə bA','to the dawn|tu ðə dɔn','on the waves|ɑn ðə wAvz'],
 ['Moon and sun|mun ænd sʌn','Sea and sky|si ænd skI','Hand in hand|hænd ɪn hænd','Heart to heart|hɑɹt tu hɑɹt'],
 ['we are one|wi ɑɹ wʌn','we will rise|wi wɪl ɹIz','we sail on|wi sAl ɑn','we are here|wi ɑɹ hɪɹ']
 ],
 el:[
 ['Οι φωτιές|i fo tjes','Τα βουνά|ta vu na','Τα νερά|ta ne ɾa','Τα κλαδιά|ta kla ðʝa'],
 ['με καλούν|me ka lun','τραγουδούν|tɾa ɣu ðun','ξενυχτούν|kse ni xtun','μου μιλούν|mu mi lun'],
 ['Μια φωνή|mɲa fo ni','Μια ευχή|mɲa ef çi','Μια κλωστή|mɲa klo sti','Μια ρωγμή|mɲa ɾo ɣmi'],
 ['στη σιωπή|sti sjo pi','στη βροχή|sti vɾo çi','στο νερό|sto ne ɾo','στην αυγή|stin av ʝi'],
 ['Πάρε με|pa ɾe me','Βρες με πια|vɾes me pja','Κράτα με|kɾa ta me','Φίλα με|fi la me'],
 ['στο γιαλό|sto ʝa lo','στο νησί|sto ni si','στη στεριά|sti ste ɾʝa','στο βοριά|sto vo ɾʝa'],
 ['Φως της γης|fos tis ʝis','Φως μικρό|fos mi kɾo','Ουρανέ|u ɾa ne','Άνεμε|a ne me'],
 ['δείξε μου|ði kse mu','λάμψε πια|lam pse pja','μη χαθείς|mi xa θis','θα σε βρω|θa se vɾo']
 ]
}
const forms=[
 ['intro',3,[]],['verse',5,[0,1,2,3]],['refrain',5,[4,5,4,5]],['interlude',2,[]],
 ['verse',5,[6,7,8,9]],['refrain',4,[4,5,4,5]],['bridge',3,[10,11]],['solo',3,[]],
 ['refrain',5,[4,5,4,5]],['finale',2,[]]
]
export const layout=forms.flatMap(([section,n,sequence])=>Array.from({length:n},(_,i)=>({section,line:sequence[i]??-1,bar:i})))
export function song(seed,lang,nativeSolo=false,d=null){
 const bank=banks[lang],lines=[]
 let s=seed>>>0
 const draw=n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return (s>>>8)%n}
 const offset=bank.map(a=>draw(a.length)),count=bank.map(()=>0)
 const part=i=>bank[i][(offset[i]+count[i]++)%bank[i].length].split('|')
 const key=57+draw(5)
 const scale=d?.intervals??(lang==='el'?[0,2,3,5,7,8,10,12]:[0,2,4,5,7,9,11,12])
 const bpm=d?Math.round(d.bpm*(.98+draw(5)/100)):80
 const orders=[[0,2,1,4,2,0],[2,3,4,5,4,2],[4,5,4,2,1,0],[2,1,0,1,2,4],[4,5,7,5,4,2],[5,4,3,2,1,0],[0,2,4,2,1,0],[3,2,1,0,1,2]]
 const variant=draw(2)
 for(let i=0;i<12;i++){
  const group=[0,2,0,2,4,6,0,2,0,2,2,6][i]
  const [a,p]=part(group),[b,q]=part(group+1)
  const ipa=(p+' '+q).split(' ')
  const order=orders[i===4||i===5?i:(i+variant*2)%orders.length]
  const syllables=ipa.map((syll,j)=>({ipa:(j?' ':'')+syll,note:key+scale[order[Math.floor(j*6/ipa.length)]],beats:Math.round((j===ipa.length-1?.79:.47)*6/ipa.length*40)/40}))
  if(d){
   for(const [j,s] of syllables.entries()){
    const k=j===5?(i%2?0:2):j%2?order[j]:d.motif[(j+i+variant)%8]
    s.note=key+scale[k]
    s.beats=Math.round(s.beats*d.accent*(j===2?1.12:j===3?.9:1)*40)/40
   }
  }
  let voices=i===4?['af_heart','am_michael']:i===5?['af_heart','am_michael','bf_emma','bm_george']:[i<4||i===10?'af_heart':'am_michael']
  if(d&&lang==='en'){
   const lead=({rock:'am_michael',jazz:'bf_emma',blues:'bm_george',opera:'bf_emma',epic:'bm_george',calm:'af_heart'})[d.cast]||'af_heart'
   if(i!==4&&i!==5)voices=[i<4||i===10?lead:lead[1]==='m'?'bf_emma':'am_michael']
   else if(i===4)voices=lead[1]==='m'?[lead,'af_heart']:[lead,'bm_george']
  }
  lines.push({text:a+' '+b,words:[a,b],syllables,voices:nativeSolo&&lang==='el'?['el_solo']:voices})
 }
 if(d?.festive){
  const {out,hook}=carol(seed,lang)
  for(const [i,text] of [...out.slice(0,4),...hook,...out.slice(4,8)].entries()){
   const sy=scan(text,lang,winterLex)
   lines[i]={...lines[i],text,words:text.split(' '),syllables:sy.map((x,j)=>({...x,note:key+scale[j===sy.length-1?0:orders[(i+variant)%8][j%6]],beats:3.1/sy.length}))}
  }
 }
 return {seed,key,scale,lines,lang,bpm}
}
export function lineParts(line){
 return line.voices.map((voice,k)=>({voice,words:line.words,syllables:line.syllables.map(s=>({...s,note:s.note-(voice[1]==='m'?12:0)-(k>1?5:0)}))}))
}
