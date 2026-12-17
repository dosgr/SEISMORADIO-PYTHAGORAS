from pathlib import Path
import csv,tarfile,hashlib,collections,statistics as st
def rows(f):return list(csv.DictReader(open('qa/'+f+'.csv',encoding='utf-8-sig')))
p=next(Path('../origin').glob('*cPanel*.gz'))
with p.open('rb') as f:h=hashlib.file_digest(f,'sha256').hexdigest()
assert h+'  '+p.name in Path('../origin/SHA256SUMS').read_text()
with tarfile.open(p,'r|gz',bufsize=2**20) as tar:
 base={e.name:hashlib.file_digest(tar.extractfile(e),'sha256').hexdigest() for e in tar if e.isfile()}
new={x['path']:x['sha256_Final'] for x in rows('Site-files')}
with open('qa/v4-files.csv','w',encoding='utf-8-sig') as f:
 w=csv.writer(f);w.writerow(['path','status','v4','Final'])
 for k in sorted(base.keys()|new.keys()):w.writerow([k,'added' if k not in base else 'missing' if k not in new else 'changed' if new[k]!=base[k] else 'identical',base.get(k,''),new.get(k,'')])
print(h,len(base),collections.Counter(x['status'] for x in rows('v4-files')))
l=rows('loudness')
for a in [l,[x for x in l if x['RC2_original_LUFS']]]:
 for k in ['LUFS_I','RC2_original_LUFS']:
  v=[float(x[k]) for x in a if x.get(k)]
  print(k,len(v),st.median(v),st.pstdev(v),min(v),max(v),sum(-20<=t<=-16 for t in v))
print('peak',max(float(x['dBTP']) for x in l))
