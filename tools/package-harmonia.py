from pathlib import Path
import hashlib,tarfile,os,csv
root=Path('dev');old=Path('orig');out=Path('deliver');out.mkdir(exist_ok=True)
q=root/'QA/harmonia'
def paths(d):return {p.relative_to(d).as_posix() for p in d.rglob('*') if p.is_file()}
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
original=paths(old);new=paths(root)
assert original<=new
reasons={'src/app.js':'UI selection, activation and voyage restoration','src/gaia/ui.mjs':'opt-in badges, favourites, mix levels and presence totals','presence.php':'aggregate Harmonia under matching Atlas channel after validating ID','src/share-panel.mjs':'preserve engine on channel share','sw.js':'cache revision and optional voice lookup','src/project/offline-storage.mjs':'cache revision','offline-manifest.json':'offline integrity index','widgets/builder.mjs':'opt-in engine parameter','widgets/radio.mjs':'engine routing on play','index.html':'engine option and script cache version','en/index.html':'engine option and script cache version','package.json':'preview version','build.json':'preview version and cache ID','CITATION.cff':'preview label and archived v3 DOI','CHANGELOG.md':'new entry, history preserved'}
install=set((q/'v3-install-files.txt').read_text().splitlines())|{x for x in new-original if x.startswith(('src/harmonia/','vendor/lame/','docs/HARMONIA-')) or x=='harmonia-voices.json'}
for x in ['src/audio.js','src/gaia/player.mjs','src/gaia/score.mjs','src/gaia/ensemble.mjs','src/gaia/director.mjs','src/phrase-score.mjs','src/master-worklet.js','widgets/gaia.js']:
 assert sha(root/x)==sha(old/x)
for x in original:
 if x.startswith(('src/voyage/','src/gaia/neural/','data/','src/orchestra/','assets/','rank/','api/','src/gaia/voices/','src/gaia/field/')):assert sha(root/x)==sha(old/x)
for x in install:
 assert (root/x).is_file()
for scope,names in [('cPanel-Install',install),('Source',new)]:
 path=out/('SEISMORADIO-PYTHAGORAS-GAIA-HARMONIA-v4.0.0-preview-'+scope+'.tar.gz')
 with tarfile.open(path,'w:gz',compresslevel=3) as t:
  dirs={p.as_posix() for x in names for p in Path(x).parents if p!=Path('.')}
  for x in sorted(dirs)+sorted(names):
   p=root/x;assert not p.is_symlink() and not p.is_absolute() and '..' not in p.parts
   info=t.gettarinfo(str(p),arcname=x);info.uid=info.gid=0;info.uname=info.gname='';info.mode=0o755 if p.is_dir() else 0o644
   if p.is_dir():t.addfile(info)
   else:
    with p.open('rb') as f:t.addfile(info,f)
 with tarfile.open(path) as t:
  found=set()
  for m in t:
   if m.isdir():assert m.mode==0o755;continue
   assert m.isfile() and m.mode==0o644 and m.name in names
   assert hashlib.sha256(t.extractfile(m).read()).hexdigest()==sha(root/m.name);found.add(m.name)
  assert names==found
 print(path.name,len(found),path.stat().st_size,flush=True)
with (out/'HARMONIA-File-Comparison.csv').open('w',encoding='utf-8-sig') as f:
 w=csv.writer(f);w.writerow(['path','v3 SHA256','preview SHA256','status','install','reason'])
 for x in sorted(new):
  h=sha(root/x);v=sha(old/x) if x in original else ''
  status='unchanged' if v==h else 'modified' if v else 'new'
  reason='' if v==h else reasons.get(x,'preview guide and link' if v else 'new implementation, dependency, documentation or QA')
  w.writerow([x,v,h,status,int(x in install),reason])
