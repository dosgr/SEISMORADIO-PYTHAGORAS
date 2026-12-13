from pathlib import Path
import subprocess as sp,re,json,concurrent.futures as cf,csv,hashlib
def stats(p):
 result=sp.run(['ffmpeg','-hide_banner','-nostats','-xerror','-i',str(p),'-af','silencedetect=n=-65dB:d=2,ebur128=peak=sample:framelog=verbose','-f','null','-'],capture_output=True,check=True,text=True).stderr
 def n(k):return float(re.findall(k+r':\s+([-\d.]+)',result)[-1])
 return dict(lufs=n('I'),peak=n('Peak'),lra=n('LRA'),silences=re.findall(r'silence_duration: ([\d.]+)',result))
q=Path('dev/QA/poesis')
def check(p):
 a=stats(p)
 duration=float(sp.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(p)]))
 assert abs(duration-(300 if p.parent.name=='tracks' else 20))<.2
 d=json.loads(p.with_suffix('.json').read_text()) if p.parent.name=='tracks' else {}
 tt=d.get('timing') or []
 ratios=[v/x['limit'] for x in tt for v in x['seconds']]
 if d:
  assert d['lines']==len(tt)==(0 if d['meta']['id']=='gaia-choir' else 19)
  if tt:
   assert len([x for x in p.with_suffix('.lrc').read_text().splitlines() if re.match(r'^\[\d.*\].+',x)])==23
  (q/p.with_suffix('.json').name).write_text(json.dumps(d,ensure_ascii=False,indent=2))
 return dict(file=p.name,duration=duration,**a,parts=len(ratios),overruns=sum(x>1 for x in ratios),maxFraction=round(max(ratios or [0]),4),renderSec=round(d.get('wall',0),2),rssMiB=d.get('rssMiB',0),title=d.get('title',''),sha256=hashlib.sha256(p.read_bytes()).hexdigest())
items=sorted(Path('tracks').glob('*.mp3'))+sorted(Path('AB').glob('*.mp3'))
assert len(items)==19
with cf.ThreadPoolExecutor(4) as pool:out=list(pool.map(check,items))
with (q/'audio.csv').open('w',encoding='utf-8-sig') as f:
 w=csv.DictWriter(f,fieldnames=out[0]);w.writeheader();w.writerows(out)
for x in out:print(x['file'],x['lufs'],x['peak'],x['overruns'],x['silences'])
