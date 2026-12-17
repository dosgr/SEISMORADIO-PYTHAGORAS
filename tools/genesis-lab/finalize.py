from pathlib import Path
import json,hashlib
a=Path('app')
def edit(name,*changes):
 p=a/name;t=p.read_text()
 for x,y in changes:t=t.replace(x,y)
 p.write_text(t)
m=json.loads((a/'offline-manifest.json').read_text())
m.update(json.loads((a/'build.json').read_text()))
for x in [*sorted((a/'src/genesis').rglob('*')),a/'docs/GENESIS.md']:
 if x.is_file() and x.suffix not in ('.onnx','.emb') and str(x.relative_to(a)) not in [z['path'] for z in m['files']]:m['files'].append(dict(path=str(x.relative_to(a))))
for f in m['files']:
 b=(a/f['path']).read_bytes();f.update(bytes=len(b),sha256=hashlib.sha256(b).hexdigest())
m['bytes']=sum(x['bytes'] for x in m['files'])
print(m.keys(),len(m['files']),m['bytes'])
(a/'offline-manifest.json').write_text(json.dumps(m,separators=(',',':')))
