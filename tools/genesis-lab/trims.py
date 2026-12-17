from pathlib import Path
import json,glob
p=Path('app/src/genesis/gain.mjs')
s=Path('dev/gainRC.mjs').read_text()
a=json.loads(s.split('trims=')[1].split('export')[0])
for f in glob.glob('qa/before*.log'):
 for line in open(f):
  if not line.startswith('['):continue
  eng,key,v,ms,i,tp,stats=json.loads(line)
  k=eng.lower()+':'+key
  delta=max(-3,min(7,(-19.1-float(i))*.88))
  a[k]=round(a.get(k,1)*10**(delta/20),5)
p.write_text(s.split('trims=')[0]+'trims='+json.dumps(a,indent=1)+'\nexport'+s.split('export')[1])
