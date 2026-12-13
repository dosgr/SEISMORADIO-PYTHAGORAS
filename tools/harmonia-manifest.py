from pathlib import Path
import hashlib,json
root=Path('dev')
def item(p):
 b=p.read_bytes()
 return dict(path=p.relative_to(root).as_posix(),bytes=len(b),sha256=hashlib.sha256(b).hexdigest())
def write(p,x):(root/p).write_text(json.dumps(x,separators=(',',':')))
write('harmonia-voices.json',[item(x) for x in sorted((root/'src/gaia/neural').glob('*')) if x.suffix in ['.wasm','.mjs','.json','.bin','.onnx']])
files={root/x['path'] for x in json.load(open('orig/offline-manifest.json'))['files']}
files.add(root/'vendor/lame/lamejs.js')
files.update((root/'src/harmonia').glob('*'));files.update((root/'docs').glob('HARMONIA*'));files.add(root/'harmonia-voices.json')
files.update(p for p in (root/'src/gaia').rglob('*') if p.is_file() and 'neural' not in p.parts)
ls=[item(p) for p in sorted(files)]
write('offline-manifest.json',dict(**json.load(open('dev/build.json')),files=ls,bytes=sum(x['bytes'] for x in ls)))
print(len(ls),sum(x['bytes'] for x in ls))
