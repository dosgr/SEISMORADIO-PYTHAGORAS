from pathlib import Path
import hashlib,tarfile,json,csv,os,sys
def sha(f):
 with open(f,'rb') as src:return hashlib.file_digest(src,'sha256').hexdigest()
def pack(dest,items,base=Path('.')):
 paths=sorted({f for p in items for f in ([p] if p.is_file() else p.rglob('*')) if f.is_file() and '__pycache__' not in f.parts})
 dig={str(f.relative_to(base)):sha(f) for f in paths}
 dirs=sorted({str(k) for f in dig for k in Path(f).parents if str(k)!='.'})
 def mod(x):
  x.mode=0o755 if x.isdir() else 0o644
  x.uid=x.gid=0;x.uname=x.gname='';return x
 with tarfile.open(dest,'w:gz',compresslevel=1) as t:
  for f in dirs+list(dig):t.add(base/f,arcname=f,recursive=False,filter=mod)
 with tarfile.open(dest,'r|gz',bufsize=2**20) as t:
  count=0
  for x in t:
   assert not x.name.startswith('/') and '..' not in x.name.split('/')
   if x.isdir():assert x.mode==0o755;continue
   assert x.isfile() and x.mode==0o644
   assert hashlib.file_digest(t.extractfile(x),'sha256').hexdigest()==dig[x.name]
   count+=1
  assert count==len(dig)
 print(dest,len(dig),len(dirs),sha(dest),flush=True)
def site(root):
 return {str(f.relative_to(root)):sha(f) for f in root.rglob('*') if f.is_file() and f.relative_to(root).parts[0] not in ['tests','tools','future','common-engine','research']}
app=Path('app')
docs=list(map(Path,['GENESIS-Final-Guide.md','GENESIS-Final-QA.md','GENESIS-Final-Comparisons.csv','GENESIS-Final-Voices.csv']))
if sys.argv[1]=='site':
 old=site(Path('../final/app'));new=site(app)
 assert set(old)<=set(new) and len(old)==682
 with open('qa/Site-files.csv','w',encoding='utf-8-sig') as file:
  w=csv.writer(file);w.writerow(['path','status','sha256_RC2','sha256_Final'])
  for k,v in sorted(new.items()):w.writerow([k,'added' if k not in old else 'identical' if old[k]==v else 'changed',old.get(k,''),v])
 for f in json.load(open(app/'offline-manifest.json'))['files']+json.load(open(app/'harmonia-voices.json')):assert new[f['path']]==f['sha256']
 folder=app/'src/genesis/voices/chiaki-1.8'
 for n,m in json.load(open(folder/'manifest.json')).items():assert sha(folder/n)==m['sha256']
 print('identity',sum(old.get(k)==v for k,v in new.items()),'changed',sum(k in old and old[k]!=v for k,v in new.items()),'added',len(new)-len(old))
 pack('GAIA-GENESIS-v5.0.0-Final-cPanel.tar.gz',[app/k for k in new],app)
if sys.argv[1]=='source':
 pack('GAIA-GENESIS-v5.0.0-Final-Source.tar.gz',[app,Path('dev'),Path('qa'),*docs])
if sys.argv[1]=='qa':
 pack('GAIA-GENESIS-v5.0.0-Final-QA.tar.gz',[Path('qa'),*docs,Path('dev/banks.csv'),Path('dev/Phase2-licenses.md')])
