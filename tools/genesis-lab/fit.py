# SPDX-License-Identifier: AGPL-3.0-only
from pathlib import Path
import numpy as np,json,hashlib
root=Path(__file__).parent
a=np.load(root/'frames.npz')['frames']
out=root.parent/'app/src/genesis/voices/1'
out.mkdir(parents=True,exist_ok=True)
groups=[[] for _ in range(4)];i=0
for name,n in json.load(open(root/'sources.json')):
 s=name.split('/')[1];f=s.startswith('female');idx=int(s[6 if f else 4:])
 groups[(0 if f else 2)+(idx%2)].append(a[i:i+n]);i+=n
manifest={}
for j,g in enumerate(groups):
 data=np.concatenate(g);rng=np.random.default_rng(413+j)
 tr,va=[data[data[:,0]==k,2:] for k in [0,1]]
 W=[rng.normal(size=(6,48),scale=.22),np.zeros(48),rng.normal(size=(48,24),scale=.14),np.zeros(24)]
 m=[0]*4;v=[0]*4;step=0;best=1
 def net(b):
  h=np.tanh(b[:,:6]@W[0]+W[1]);return h,h@W[2]+W[3]-b[:,6:]
 for ep in range(60):
  for b in np.array_split(rng.permutation(tr),40):
   step+=1;h,r=net(b);d=r/len(b);u=(d@W[2].T)*(1-h*h)
   for k,x in enumerate([b[:,:6].T@u,u.sum(0),h.T@d,d.sum(0)]):
    m[k]=.9*m[k]+.1*x;v[k]=.999*v[k]+.001*x*x;W[k]-=.004*m[k]/(np.sqrt(v[k])+1e-8)
  loss=float(np.mean(net(va)[1]**2))
  if loss<best:
   best=loss;blob=np.concatenate([x.ravel() for x in W]).astype('<f4').tobytes();epoch=ep+1
 id=['f1','f2','m1','m2'][j];(out/(id+'.bin')).write_bytes(blob)
 manifest[id]=dict(sha256=hashlib.sha256(blob).hexdigest(),epoch=epoch,validation=best,train=len(tr),val=len(va))
print(manifest);(out/'models.json').write_text(json.dumps(manifest,indent=2))
