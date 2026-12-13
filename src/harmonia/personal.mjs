// SPDX-License-Identifier: AGPL-3.0-only
import {scan,words} from './poesis.mjs'
import phones from './phones.mjs'
let dictionary,locale
export async function personal(text,lang){
 const lines=text.trim().normalize('NFC').split(/\r?\n/).map(x=>x.trim())
 if(lines.length!==4||lines.some(x=>x.length>90||!(lang==='el'?/^[Α-Ωα-ωάέήίόύώϊϋΐΰΆΈΉΊΌΎΏ ,.!;·-]+$/:/^[a-zA-Z ,.!?-]+$/).test(x)))throw Error('4 × '+lang.toUpperCase())
 const lex=Object.create(null),need=lines.flatMap(words).filter(w=>!Object.hasOwn(phones,w))
 if(need.length){
  if(locale!==lang){
   const response=await fetch(new URL('./'+lang+'.lex.gz',import.meta.url))
   if(!response.ok)throw Error('Lexicon')
   const bytes=new Uint8Array(await response.arrayBuffer())
   const body=new Blob([bytes])
   const list=bytes[0]===31?await new Response(body.stream().pipeThrough(new DecompressionStream('gzip'))).text():await body.text()
   dictionary=new Map(list.trim().split('\n').map(l=>l.split(' ')));locale=lang
  }
  for(const w of need){
   if(!dictionary.has(w))throw Error('⚠ '+w)
   lex[w]=dictionary.get(w)
  }
 }
 for(const x of lines){
  const n=scan(x,lang,lex).length
  if(n<5||n>11)throw Error(n+' ∉ 5–11 · '+x)
 }
 return {lang,lines,lex}
}
