from pathlib import Path
import hashlib,json,numpy as np,statistics,csv,soundfile as sf
def read(n):return [json.loads(l) for l in open('qa/'+n+'.log') if l.startswith('[')]
out=[]
for f in sorted(Path('listening/audio').glob('*.wav')):
 for k in [f,f.with_suffix('.mp3')]:
  data,s=sf.read(k);assert np.isfinite(data).all() and abs(data).max()>.001
  out.append([k.name,len(data)/s,s,float(abs(data).max()),hashlib.sha256(k.read_bytes()).hexdigest()])
print('audio',len(out))
with open('qa/audio.csv','w') as f:
 w=csv.writer(f);w.writerow(['file','s','Hz','absPeak','sha256']);w.writerows(out)
for i in range(19):
 print(i,len({x[4] for x in out if x[0].endswith('-%02d.wav'%i)}))
