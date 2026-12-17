from pathlib import Path
import json
a=[json.loads(l) for l in open('qa/baseline.log') if l.startswith('[')]
out={}
for engine,id,_,_,i,tp,_ in a:
 if engine=='Atlas':continue
 trim=max(-5,min(9 if engine=='Harmonia' else 12,(-19.5-float(i))*.88,-1.7-float(tp)))
 out[engine.lower()+':'+id]=round(10**(trim/20),4)
Path('app/src/genesis/gain.mjs').write_text('// SPDX-License-Identifier: AGPL-3.0-only\nconst trims='+json.dumps(out,indent=1)+'\nexport const trim=(engine,id)=>trims[engine+":"+id]??1\n')
for l in open('qa/levels.log'):
 if not l.startswith('["Atlas"'):continue
 engine,id,_,_,i,tp,_=json.loads(l)
 db=max(-14,min(7,(-19.5-float(i))*.86,-1.7-float(tp)))
 out['atlas:'+id]=round(10**(db/20),4)
Path('app/src/genesis/gain.mjs').write_text('// SPDX-License-Identifier: AGPL-3.0-only\nconst trims='+json.dumps(out,indent=1)+'\nexport const trim=(engine,id)=>trims[engine+":"+id]??1\n')
