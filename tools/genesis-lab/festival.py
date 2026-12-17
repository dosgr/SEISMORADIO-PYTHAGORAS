from pathlib import Path
import gzip,json
p=Path('app/src/harmonia')
a=[l.split('|') for l in Path('dev/festival.txt').read_text().splitlines()]
lex={}
for i,lang in enumerate(['el','en']):
 d=dict(l.strip().split(' ',1) for l in gzip.open(p/(lang+'.lex.gz'),'rt') if ' ' in l)
 for line in a:
  for t in line[2*i:2*i+2]:
   for w in t.lower().split():
    if w in d:lex[w]=d[w]
    elif i:print('unknown',w)
(p.parent/'genesis/carols.mjs').write_text('// SPDX-License-Identifier: AGPL-3.0-only\nconst couplets='+json.dumps(a,ensure_ascii=False)+'\nexport const winterLex='+json.dumps(lex,ensure_ascii=False)+"""
export function carol(seed,lang){
 let s=seed>>>0
 const draw=n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return (s>>>8)%n}
 const pick=i=>couplets[i].slice(lang==='el'?0:2,lang==='el'?2:4)
 const verses=Array.from({length:10},(_,i)=>i),out=[]
 while(verses.length)out.push(...pick(verses.splice(draw(verses.length),1)[0]))
 const k=draw(3)
 return {out,hook:[...pick(10+k),...pick(10+(k+1)%3)]}
}
""")
