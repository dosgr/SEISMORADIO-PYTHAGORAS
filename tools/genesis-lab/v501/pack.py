from pathlib import Path
import sys
exec(Path('dev/build.py').read_text().split("docs=list")[0])
if sys.argv[1]=='site':
 old=site(Path('baseline')); new=site(app)
 assert set(old)<=set(new) and len(old)==687
 assert all(old[k]==new[k] for k in old if k.endswith(('.php','.onnx','.bin','.htaccess','.emb')))
 with open('results/files.csv','w') as f:
  w=csv.writer(f);w.writerow(['path','v5.0.0','v5.0.1'])
  for k in sorted(new):w.writerow([k,old.get(k,''),new[k]])
 print([x for x in new if new[x]!=old.get(x)])
 pack(Path('out/GAIA-GENESIS-v5.0.1-cPanel.tar.gz'),[app/k for k in new],app)
else:
 pack(Path('out/GAIA-GENESIS-v5.0.1-Source.tar.gz'),[app,Path('dev'),Path('qa'),Path('results')]+list(Path('out').glob('*.md'))+list(Path('out').glob('*.csv'))+list(Path('out').glob('*.html')))
