// SPDX-License-Identifier: AGPL-3.0-only
const sections={intro:'Εισαγωγή',verse:'Κουπλέ',refrain:'Ρεφρέν',interlude:'Οργανικό',bridge:'Γέφυρα',solo:'Σόλο',finale:'Φινάλε'}
export function displaySong(audio,p,lang,element){
 const el=lang==='el',grand=p?.group==='grand'
 element.hidden=!(p?.group==='songs'||(grand&&audio?.enableAI))
 if(element.hidden)return
 const size=(grand?audio.nativeSolo:p.language==='el')?'74 MB':'100 MB'
 const info=audio?.gaiaProgress
 const time=audio?.context?.currentTime
 const f=audio?.playing&&audio.produced.findLast(x=>x.generation===audio.generation&&x.start<=time&&time<x.end&&x.phrase.gaia===p.id)
 const phrase=f?.phrase
 const status=info?.error?(el?'Φωνή μη διαθέσιμη · παίζει η ορχήστρα. Παύση και εκκίνηση για νέα προσπάθεια.':'Voice unavailable · instrumental only. Pause and play to retry.'):
 !audio?.playing?(el?'Τοπική σύνθεση · πρώτη λήψη ≈ ':'Local synthesis · initial download ≈ ')+size:
 phrase?.section?[(el?sections[phrase.section]:phrase.section.toUpperCase()),phrase.lyric].filter(Boolean).join('  ·  '):
 info?.next||info?.ready?(el?'Έτοιμο · αναμονή μουσικής φράσης':'Ready · waiting for the next phrase'):
 (el?'Ορχήστρα · προετοιμασία φωνής ':'Instrumental · preparing voice ')+(info?info.done+' / '+info.n:'…')+' · '+size
 const text='AI Songs ∞ · Experimental   /   '+status
 if(element.textContent!==text)element.textContent=text
 element.dataset.lyric=phrase?.lyric||''
}
