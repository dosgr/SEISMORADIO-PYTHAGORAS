from pathlib import Path
import json,csv,statistics as st,collections
def rows(pattern):
 for f in sorted(Path('qa').glob(pattern)):
  for l in f.read_text().splitlines():
   if l.startswith('['):yield json.loads(l)
   if l.startswith(('ERROR','FAIL','Traceback')):print('problem',f,l[:180])
def save(filename,labels,records):
 with open('qa/'+filename+'.csv','w',encoding='utf-8-sig') as f:
  w=csv.writer(f);w.writerow(labels.split());w.writerows(records)
live=list(rows('blocks/*.log'))
save('live','engine id program slider start_s cpu_percent rss_MiB active_engine active_channel playing error late missed_vocal sampled_peak tree meter layers voice_error',live)
print('live',len(live),len(set((x[0],x[1]) for x in live)),collections.Counter(x[0] for x in live))
print('anomalies',[(x[0],x[1],x[8],x[10:15],x[-1]) for x in live if x[7]!=x[0] or x[1]!=x[8] or not x[9] or x[10] or x[11] or x[12] or not x[13] or x[14]!=x[1].startswith('gaia-christmas-') or x[-1]])
for e in ('classic','atlas','harmonia'):
 s=[x for x in live if x[0]==e];print(e,'max RSS',max(x[6] for x in s),'medianCPU',st.median(x[5] for x in s),'median delay',st.median(x[4] for x in s),'peak',max(x[13] for x in s))
l=list(rows('levels-*.log'))
save('levels','engine id voice elapsed_ms LUFS_I dBTP seconds',[[*x[:6],x[6]['length']] for x in l])
print('levels',len(l),len(set((x[0],x[1]) for x in l)))
v=[float(x[4]) for x in l];print('LUFS',min(v),st.median(v),max(v),st.pstdev(v),'true peak',max(float(x[5]) for x in l))
print('loudest',sorted(l,key=lambda x:float(x[5]))[-1])
print('previews',len(list(rows('previews.log')))*3)
print('coverage',len(list(csv.DictReader(open('qa/coverage.csv')))))
