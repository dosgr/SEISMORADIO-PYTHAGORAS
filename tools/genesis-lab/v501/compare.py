from pathlib import Path as P
import json,csv,numpy as np,wave,zipfile,statistics as st,hashlib
out=P('out')
def load(site):return [json.loads(x) for x in P('results/'+site+'.jsonl').read_text().splitlines()]
v=['baseline','app']
d={k:load(k) for k in v}
names={'f1':'Iris F1','f2':'Iris F2','m1':'Iris M1','m2':'Iris M2','hf1':'Iris F1 + v4','hm2':'Iris M2 + v4','auto':'Auto v4','duet':'Iris Duo','choir':'Iris Choir','chiaki':'CHiAKi 1.8','af_heart':'Kokoro Heart','am_michael':'Kokoro Michael','bf_emma':'Kokoro Emma','bm_george':'Kokoro George'}
def files(k,l):
 if k=='chiaki':return list(P('app/src/genesis/voices/chiaki-1.8').glob('*.onnx'))+list(P('app/src/genesis/voices/chiaki-1.8').glob('*.emb'))
 if k in ['f1','f2','m1','m2','duet','choir']:return [P('app/src/genesis/voices/1/'+s+'.bin') for s in {'duet':['f1','m1'],'choir':['f1','m1','f2','m2']}.get(k,[k])]
 if k in ['auto','hf1','hm2']:return (files(k[1:],l) if k!='auto' else [])+([P('app/src/gaia/neural/greek.onnx')] if l=='el' else files('am_michael' if k=='hm2' else 'af_heart',l))
 return [P('app/src/gaia/neural/'+n) for n in ('score.onnx',k+'.bin')]
html="""<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>GAIA ∞ A/B</title>
<style>body{background:#071623;color:#e5f4ff;font:16px system-ui;max-width:980px;margin:auto;padding:20px}h1,h2{color:#8cecff}article{display:flex;align-items:center;gap:14px;flex-wrap:wrap;border-top:1px solid #305063;padding:14px 0}b{width:160px}label{flex:1}audio{display:block;width:100%;min-width:220px;margin:6px 0}</style><h1>GAIA PHONI ∞ · A/B</h1><p>Ίδιες φράσεις και νότες · Same lyrics and notes. A = v5.0.0, B = v5.0.1. Οι ταυτόχρονες φωνές ακούγονται μαζί. Listen to one version at a time.</p>"""
with open(out/'GENESIS-v5.0.1-AI-Voice-Benchmark.csv','w',encoding='utf-8-sig') as f,zipfile.ZipFile(out/'GENESIS-v5.0.1-Listening-Comparison.zip','w',8) as z:
 w=csv.writer(f);w.writerow(['profile','lang','weights_bytes','models','v500_first_ms','v501_first_ms','first_improvement_pct','v500_repeat_ms','v501_repeat_ms','duration500_s','duration501_s','first_RTF500','first_RTF501','cpu500_pct','cpu501_pct','rss500_MiB','rss501_MiB','parts','identical_pcm','naturalness','mode'])
 for l,text in [('el','Ο άνεμος φυσά'),('en','The wind is calling')]:
  html+='<h2>'+text+'</h2>'
  for k,n in names.items():
   html+='<article><b>'+n+'</b>'
   vals=[];pcm=[]
   for j,site in enumerate(v):
    rows=[r for r in d[site] if r[:3]==['voice',l,k]]
    assert len(rows)==2,(site,l,k)
    vals.append(rows);tracks=[]
    for p in sorted(P('listen').glob(f'{l}-{k}-{site}-*.wav')):
     with wave.open(str(p)) as a:
      sr=a.getframerate();tracks.append(np.frombuffer(a.readframes(a.getnframes()),'<i2').astype(float))
    assert len(tracks)==rows[0][6]
    data=np.zeros(max(map(len,tracks)))
    for y in tracks:data[:len(y)]+=y/len(tracks)
    assert np.abs(data).max()>10
    raw=data.astype('<i2').tobytes();pcm.append(raw);name=f'{l}-{k}-{["A","B"][j]}.wav'
    import io
    buf=io.BytesIO()
    with wave.open(buf,'wb') as a:a.setparams((1,2,sr,0,'NONE',''));a.writeframes(raw)
    z.writestr(name,buf.getvalue())
    html+=f'<label>{["A · 5.0.0","B · 5.0.1"][j]}<audio controls preload="none" src="{name}"></audio></label>'
   html+='</article>'
   (x,xr),(y,yr)=vals
   fs=files(k,l)
   w.writerow([n,l,sum(p.stat().st_size for p in fs),'+'.join(p.name for p in fs),round(x[4],2),round(y[4],2),round(100*(1-y[4]/x[4]),2),round(xr[4],2),round(yr[4],2),round(x[5],4),round(y[5],4),round(x[4]/1000/x[5],4),round(y[4]/1000/y[5],4),round(x[7],1),round(y[7],1),x[8],y[8],y[6],pcm[0]==pcm[1],'NOT TESTED','sequential previews, shared session, before node.start'])
 z.writestr('START.html',html+"""<p>Vocal: CHiAKi (DiffSinger) 1.8 · Suzukaze Chiaki / Chiaki.C. Iris · VocalSet (Wilkins, Seetharaman, Wahl & Pardo, CC BY 4.0), processed for GAIA. Piper Rapunzelina, Kokoro. Developed in Greece — Powered by dOs.Gr</p><script>document.addEventListener('play',e=>document.querySelectorAll('audio').forEach(x=>{if(x!==e.target)x.pause()}),true)</script>""")
with zipfile.ZipFile(out/'GENESIS-v5.0.1-Screenshots.zip','w',8) as z:
 for p in P('shots').glob('*.png'):
  if p.name not in ['menu.png','mobile.png']:z.write(p,p.name)
with open(out/'GENESIS-v5.0.1-Performance-Comparison.csv','w',encoding='utf-8-sig') as f:
 w=csv.writer(f);w.writerow(['build','width','run','ready_ms','DOMContentLoaded_ms','Play_signal_ms','page_resource_bytes','fps','max_frame_gap_ms','lateTicks','cpu_pct','rss_MiB','status'])
 for site in v:
  for row in d[site]:
   if row[0]=='general':
    _,width,i,*values=row
    if values[-2]<0:values[-2]=None
    w.writerow([site,width,i]+[round(r,3) if r!=None else '' for r in values]+['PASS'])
   if row[:2]==['fail',390]:w.writerow([site,390]+['']*10+['TIMEOUT 45s'])
  for width in [1280,390,768]:
   rows=[r[3:] for r in d[site] if r[:2]==['general',width]]
   if rows:print(site,width,[round(st.median(x),2) for x in zip(*rows)],'range',min(r[2] for r in rows),max(r[2] for r in rows),'sd',st.pstdev(r[2] for r in rows))
