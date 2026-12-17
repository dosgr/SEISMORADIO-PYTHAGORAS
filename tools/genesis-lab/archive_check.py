import tarfile,hashlib,json
from pathlib import Path
folder=Path('app')
def sha(b):return hashlib.sha256(b).hexdigest()
idx=json.loads((folder/'offline-manifest.json').read_text())
for f in idx['files']+json.loads((folder/'harmonia-voices.json').read_text()):assert sha((folder/f['path']).read_bytes())==f['sha256']
c=folder/'src/genesis/voices/chiaki-1.8'
for n,v in json.loads((c/'manifest.json').read_text()).items():assert sha((c/n).read_bytes())==v['sha256']
with tarfile.open('GAIA-GENESIS-v5.0.0-rc2-cPanel.tar.gz','r|gz',bufsize=2**20) as t:
 files=set()
 for f in t:
  assert f.isfile() and '..' not in f.name and not f.name.startswith('/')
  assert sha(t.extractfile(f).read())==sha((folder/f.name).read_bytes()),f.name
  files.add(f.name)
 assert len(files)==682
 print(len(files),'matches, manifests OK')
