from pathlib import Path
import json,csv,statistics as st
def data(glob):
 d={}
 for f in Path('qa').glob(glob):
  for l in f.read_text().splitlines():
   if not l.startswith('['):continue
   e,k,v,t,i,tp,s=json.loads(l)
   d[e,k]=[s['seconds'],float(i),float(tp),t]
 return d
b=data('before*.log');a=data('measured*.log')
assert set(b)==set(a) and len(b)==249,(len(b),len(a))
with open('GENESIS-Audio.csv','w',encoding='utf-8-sig') as file:
 w=csv.writer(file)
 w.writerow(['engine','channel','before_s','before_LUFS','before_dBTP','before_ms','after_s','after_LUFS','after_dBTP','after_ms'])
 for k in sorted(a):w.writerow([*k,*b[k],*a[k]])
for e in ['Classic','Atlas','Harmonia']:
 for key,d in [('RC1',b),('RC2',a)]:
  l=[x[1] for k,x in d.items() if k[0]==e]
  print(e,key,len(l),min(l),st.median(l),max(l),'sd',round(st.pstdev(l),2),'tp',max(x[2] for k,x in d.items() if k[0]==e))
print('seconds',sum(x[0] for x in a.values()),sum(x[0] for x in b.values()))
