import numpy as np,onnxruntime as rt,json
from pathlib import Path
p=Path('../P/models/Chiaki')
o=rt.SessionOptions();o.intra_op_num_threads=2
def session(n):return rt.InferenceSession(str(p/'files'/(n+'.onnx')),o,providers=['CPUExecutionProvider'])
l=session('linguistic-variance');v=session('variance')
maps=json.load(open(p/'files/phonemes-variance.json'))
tokens='es/o es/a es/n es/e es/m es/o es/s en/f es/i es/s es/a'.split()
d=np.array([[22,32,5,20,5,20,5,6,20,7,40]],'int64')
lang=np.array([[3 if t.startswith('en') else 4 for t in tokens]],'int64')
L=d.sum();pitch=np.ones((1,L),'f')*63;sp=np.tile(np.fromfile(p/'embeds/chiaki.emb',np.float32),(1,L,1))
enc=l.run(None,dict(tokens=np.array([[maps[t] for t in tokens]],'int64'),languages=lang,ph_dur=d))[0]
b,t=v.run(None,dict(encoder_out=enc,ph_dur=d,pitch=pitch,breathiness=pitch*0,tension=pitch*0,retake=np.ones((1,L,2),bool),spk_embed=sp,steps=np.array(6,'int64')))
for x in [b,t]:print(np.percentile(x,[0,10,25,50,75,90,100]),[round(float(z.mean()),2) for z in np.split(x.ravel(),np.cumsum(d[0])[:-1])])
