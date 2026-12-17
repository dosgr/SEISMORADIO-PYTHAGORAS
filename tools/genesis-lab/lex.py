from pathlib import Path
import gzip,json,re
p=Path('app/src/harmonia')
a=[l.split('|') for l in Path('dev/couplets.txt').read_text().splitlines()]
lex={}
for i,lang in enumerate(['el','en']):
 d=dict(l.strip().split(' ',1) for l in gzip.open(p/(lang+'.lex.gz'),'rt') if ' ' in l)
 for line in a:
  for t in line[2*i:2*i+2]:
   for w in t.lower().split():
    if w in d:lex[w]=d[w]
    elif i:print('unknown',w)
(p.parent/'genesis/stanzas.mjs').write_text('// SPDX-License-Identifier: AGPL-3.0-only\nexport const poems='+json.dumps(a,ensure_ascii=False)+'\nexport const dictionary='+json.dumps(lex,ensure_ascii=False))
