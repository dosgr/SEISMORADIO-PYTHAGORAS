from pathlib import Path
import subprocess as sp,re,json,concurrent.futures as cf
def stats(p):
 result=sp.run(['ffmpeg','-hide_banner','-nostats','-i',str(p),'-af','silencedetect=n=-65dB:d=2,ebur128=peak=sample:framelog=verbose','-f','null','-'],capture_output=True,check=True,text=True).stderr
 def n(k):return float(re.findall(k+r':\s+([-\d.]+)',result)[-1])
 return dict(lufs=n('I'),peak=n('Peak'),lra=n('LRA'),silences=re.findall(r'silence_duration: ([\d.]+)',result))
def process(p):
 dst=Path('listening')/p.name
 if dst.exists():return
 x=stats(p)
 gain=round(min(-21-x['lufs'],-2.5-x['peak']),2)
 sp.run(['ffmpeg','-loglevel','error','-y','-i',str(p),'-af',f'volume={gain}dB','-codec:a','libmp3lame','-b:a','144k','-metadata','artist=Lykourgos Kekempanos (Λυκ) • DOS.GR',str(dst)],check=True)
 y=stats(dst)
 y['duration']=float(sp.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(dst)]))
 dst.with_suffix('.json').write_text(json.dumps(dict(raw=x,trimDb=gain,delivered=y),indent=2))
 print(p,y,flush=True)
with cf.ThreadPoolExecutor(3) as pool:list(pool.map(process,sorted(Path('music').glob('*.mp3'))))
for a in Path('listening').glob('A-v3-*.json'):
 b=a.with_name(a.name.replace('A-v3-','B-v4-'))
 pair=[(p,json.loads(p.read_text())) for p in (a,b)]
 target=min(x['delivered']['lufs'] for p,x in pair)
 for p,x in pair:
  if x['delivered']['lufs']-target<=.15:continue
  gain=round(x['trimDb']+target-x['delivered']['lufs'],2)
  dst=p.with_suffix('.mp3')
  sp.run(['ffmpeg','-loglevel','error','-y','-i','music/'+dst.name,'-af',f'volume={gain}dB','-codec:a','libmp3lame','-b:a','144k',str(dst)],check=True)
  x['trimDb']=gain;x['delivered'].update(stats(dst))
  p.write_text(json.dumps(x,indent=2))
