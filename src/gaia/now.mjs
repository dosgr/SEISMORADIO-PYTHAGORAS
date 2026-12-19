// SPDX-License-Identifier: AGPL-3.0-only
import {get,isIris} from '../genesis/select.mjs'
const sections={intro:'Εισαγωγή',verse:'Κουπλέ',refrain:'Ρεφρέν',interlude:'Οργανικό',bridge:'Γέφυρα',solo:'Σόλο',finale:'Φινάλε'}
export function displaySong(audio,p,lang,element){
 const el=lang==='el',grand=p?.group==='grand'
 element.hidden=!audio?.aiEnabled||!(p?.group==='songs'||(grand&&audio?.enableAI))
 if(element.hidden)return
 const v=get('singer'),greek=grand?audio.nativeSolo:p.language==='el'
 const size=v==='chiaki'?'274 MB':isIris(v)?(v==='choir'?'25 kB':v==='duet'?'13 kB':'7 kB'):greek&&(!v||/^h/.test(v))?'74 MB':'100 MB'
 const info=audio?.gaiaProgress
 const time=audio?.context?.currentTime
 const f=audio?.playing&&audio.produced.findLast(x=>x.generation===audio.generation&&x.start<=time&&time<x.end&&x.phrase.gaia===p.id)
 const phrase=f?.phrase
 const status=info?.error?(el?'Φωνή μη διαθέσιμη. Παύση και εκκίνηση για νέα προσπάθεια.':'Voice unavailable. Pause and play to retry.'):
 !audio?.playing?(el?'Τοπική σύνθεση · πρώτη λήψη ≈ ':'Local synthesis · initial download ≈ ')+size:
 phrase?.section?[(el?sections[phrase.section]:phrase.section.toUpperCase()),phrase.lyric].filter(Boolean).join('  ·  '):
 info?.next||info?.ready?(el?'Έτοιμο · αναμονή μουσικής φράσης':'Ready · waiting for the next phrase'):
 (el?'Ορχήστρα · προετοιμασία φωνής ':'Instrumental · preparing voice ')+(info?info.done+' / '+info.n:'…')+' · '+size
 const text='AI Songs ∞ · Experimental   /   '+status
 if(element.textContent!==text)element.textContent=text
 element.dataset.lyric=phrase?.lyric||''
}
