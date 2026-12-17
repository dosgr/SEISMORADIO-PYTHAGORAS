from pathlib import Path
import os,hashlib
def sha(f):
 with f.open('rb') as s:return hashlib.file_digest(s,'sha256').hexdigest()
for p in sorted(Path('tmp/retrieved').glob('G*')):
 f=Path(p.name)
 assert os.getxattr(p,'user.library-file-id')==os.getxattr(f,'user.library-file-id')
 assert sha(p)==sha(f)
 print(f.name,f.stat().st_size,'SHA256 OK')
