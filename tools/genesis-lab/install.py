from pathlib import Path
import tarfile,json,hashlib
a=Path('app')
def digest(f):return hashlib.sha256(f.read_bytes()).hexdigest()
original={str(f.relative_to('../baseRC')):digest(f) for f in Path('../baseRC').rglob('*') if f.is_file() and f.relative_to("../baseRC").parts[0] not in ["tests","tools","future","common-engine","research"]}
files={str(f.relative_to(a)):digest(f) for f in a.rglob('*') if f.is_file() and f.relative_to(a).parts[0] not in ['tests','tools','future','common-engine','research']}
assert not original.keys()-files.keys()
json.dump({'base':len(original),'final':len(files),'added':sorted(files.keys()-original.keys()),'changed':sorted(k for k in original if original[k]!=files[k])},open('qa/diff.json','w'),indent=2)
for v in json.load(open(a/'harmonia-voices.json'))+json.load(open(a/'offline-manifest.json'))['files']:assert files[v['path']]==v['sha256']
name='GAIA-GENESIS-v5.0.0-rc2-cPanel.tar.gz'
with tarfile.open(name,'w:gz',compresslevel=1) as t:
 for f in sorted(files):t.add(a/f,arcname=f)
with tarfile.open(name) as t:
 for f in t:assert hashlib.sha256(t.extractfile(f).read()).hexdigest()==files[f.name]
print('OK',len(files))
