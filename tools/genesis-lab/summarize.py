import statistics as st,json,csv,hashlib
from pathlib import Path
def read(name):return [json.loads(l) for l in Path('qa/'+name+'.log').read_text().splitlines() if l.startswith('[')]
def write(name,header,rows):
 with open('qa/'+name+'.csv','w',encoding='utf-8-sig') as file:
  w=csv.writer(file);w.writerow(header.split());w.writerows(rows)
def live():
 log=read('liveMatrix')
 print('live count',len(log))
 fail=[(x[0],x[1]) for x in log if x[7]!=x[0] or x[1]!=x[8] or not x[9] or x[10] or x[11] or x[12] or not x[13] or x[14]!=x[1].startswith('gaia-christmas-') or x[-1]]
 print('anomalies',fail)
 for eng in ('classic','atlas','harmonia'):
  s=[x for x in log if x[0]==eng]
  if s:print(eng,len(s),'rss',max(x[6] for x in s),'median delay',st.median(x[4] for x in s),'CPU mean',round(st.mean(x[5] for x in s),1),'max layers',max(x[-2] for x in s))
 write('live','engine id program slider start_s cpu_percent rss_MiB active_engine active_channel playing error late missed_vocal sampled_peak tree meter layers voice_error',log)
def soak():
 for name in ['long','finalsoak']:
  s=read(name)
  if not s:continue
  print(name,len(s),s[-1][0],round(s[-1][3][2],2),'cpu',round(st.mean(x[1] for x in s),2),'peak',max(x[2] for x in s),'rss10',st.median(x[2] for x in s[:10]),'rssEnd',st.median(x[2] for x in s[-10:]),'faults',sum(not x[3][0] or bool(x[3][1]) for x in s),'late',max(x[3][4 if name=='finalsoak' else 5] for x in s))
  if name=='finalsoak': print('generations',s[-1][3][3],'missed',max(x[3][5] for x in s),'tree',sum(x[3][7] for x in s),'peak max',max(x[3][6] for x in s),'silent snapshots',sum(x[3][6]==0 for x in s))
def audio():
 data={}
 for f in sorted(Path('qa/sound').glob('*.log')):
  for x in read('sound/'+f.stem):
   e,k,p,ms,i,tp,s=x;data[e,k,p]=[s['seconds'],float(i),float(tp),ms]
 base={}
 for x in csv.DictReader(open('dev/RC2-Audio.csv',encoding='utf-8-sig')):
  base[x['engine'],x['channel']]=[x['after_LUFS'],x['after_dBTP'],x['after_ms']]
 write('loudness','engine channel program seconds LUFS_I dBTP milliseconds RC2_original_LUFS RC2_original_dBTP RC2_original_ms',[[e,k,p,*v,*(base.get((e,k),[]) if p=='original' else [])] for (e,k,p),v in sorted(data.items())])
 print('audio count',len(data))
 for p in ['original','focus','wind','sleep','meditation']:
  for e in ['Classic','Atlas','Harmonia']:
   s=[v for (eng,k,a),v in data.items() if p==a and e==eng]
   if not s:continue
   l=[x[1] for x in s]
   print(e,p,len(s),round(st.median(l),2),round(st.pstdev(l),2),min(l),max(l),max(x[2] for x in s))
 if data:print('total duration',round(sum(x[0] for x in data.values()),2),'s')
def tempo():
 rows=read('tempoAudio')
 for eng in ['Classic','Atlas','Harmonia']:
  s=[x[-1]['seconds'] for x in rows if x[0]==eng]
  if len(s)==25:print(eng,len(s),s[0],s[8],s[-1],max(abs(s[i]*(2**((i-8)/(16 if i>8 else 32)))-s[8]) for i in range(25)))
 print('tempo events',len(read('verifyLive')))
def voices():
 b=Path('app/src/gaia/neural')
 ko=(b/'score.onnx').stat().st_size+(b/'af_heart.bin').stat().st_size
 el=(b/'greek.onnx').stat().st_size
 chi=sum(p.stat().st_size for p in Path('app/src/genesis/voices/chiaki-1.8').iterdir() if p.suffix in ('.onnx','.emb'))
 def weight(v):
  return dict(chiaki=chi,auto=el,f1=6048,f2=6048,m1=6048,m2=6048,duet=12096,choir=24192,hf1=6048+el,hm2=6048+el).get(v,ko)
 data={}
 for build in ['rc2','final']:
  if not Path('qa/'+build+'-profile.log').exists():continue
  for v,k,t,rss,cpu,stats,txt,loads in read(build+'-profile'):
   if not stats:print('missing',build,v,k,txt);continue
   d=max(x[1] for x in stats);sec=round(max(x[0]/1000+x[2] for x in stats),4)
   data[v,k,build]=[sec,d,round(sec/d,3),rss,cpu,txt,round(loads[0][0]/1000,4) if loads else 'cache']
 write('voices','voice test weights_bytes RC2_start_s RC2_audio_s RC2_RTF RC2_RSS_MiB RC2_CPU_percent RC2_text RC2_worker_s Final_start_s Final_audio_s Final_RTF Final_RSS_MiB Final_CPU_percent Final_text Final_worker_s',[[v,['first','same','plus2'][k],weight(v),*x,*data.get((v,k,'final'),[])] for (v,k,b),x in data.items() if b=='rc2'])
 for k in range(3):
  for build in ['rc2','final']:
   d=[x for (v,i,b),x in data.items() if i==k and b==build]
   if d:print('voice',build,k,len(d),st.median(x[0] for x in d),max(x[3] for x in d),data.get(('chiaki',k,build),[None])[0])
if __name__=='__main__':live();soak();audio();tempo();voices()
