// SPDX-License-Identifier: AGPL-3.0-only
import {scan,words} from './poesis.mjs'
import {single,spoken,fallback} from '../genesis/diction.mjs'
import phones from './phones.mjs'
const dicts=new Map()
async function dictionary(lang){
 if(!dicts.has(lang)){
 const r=await fetch(new URL('./'+lang+'.lex.gz',import.meta.url))
 if(!r.ok)throw Error('Lexicon')
 const b=new Uint8Array(await r.arrayBuffer()),blob=new Blob([b])
 const list=b[0]===31?await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).text():await blob.text()
 dicts.set(lang,new Map(list.trim().split('\n').map(l=>l.split(' '))))
 }
 return dicts.get(lang)
}
export async function personal(text,lang,complete=false){
 const original=text.split(/\r?\n/),lines=[],lex=Object.create(null)
 for(const line of original.filter(l=>l.trim())){
  for(const w of words(line)){
   if(single(w)||Object.hasOwn(phones,w))continue
   const greek=/[\u0370-\u03ff]/.test(w)
   let ipa=(await dictionary(greek?'el':'en')).get(w)
   if(!ipa&&greek)ipa=fallback(w)
   if(!ipa)throw Error((lang==='el'?'Δεν βρέθηκε προφορά για τη λέξη «':'No pronunciation found for “')+w+(lang==='el'?'». Δοκίμασε άλλη γραφή.':'”. Try a different spelling.'))
   lex[w]=ipa
  }
  let part=''
  for(const token of line.match(/\S+\s*/gu)||[]){
   if(part&&scan(part+token,lang,lex).length>14){lines.push(part);part=''}
   part+=token
  }
  if(part)lines.push(part)
 }
 if(!lines.length||lines.some(x=>!scan(x,lang,lex).length||scan(x,lang,lex).length>24))throw Error(lang==='el'?'Γράψε τουλάχιστον έναν στίχο. Κάθε αδιαίρετη φράση χρειάζεται 1 έως 24 συλλαβές.':'Enter at least one line. Each indivisible phrase needs 1 to 24 syllables.')
 return {lang,lines,lex,original:text,complete}
}
