from transformers import WhisperProcessor,WhisperForConditionalGeneration
from pathlib import Path
import numpy as np,soundfile as sf,torch,sys,json
from scipy.signal import resample_poly
torch.set_num_threads(2)
r=sys.argv[1]
p=WhisperProcessor.from_pretrained(r,local_files_only=True)
m=WhisperForConditionalGeneration.from_pretrained(r,local_files_only=True).eval()
for v in sys.argv[2:]:
 for lang,idx in [('el',[0,2,6]),('en',[17,18])]:
  files=[Path('listening/audio')/f'{v}-{i:02}.wav' for i in idx]
  if not all(f.exists() for f in files):continue
  x=np.concatenate([resample_poly(y,16000,s) for y,s in map(sf.read,files)])
  with torch.inference_mode():
   tokens=m.generate(p(x,sampling_rate=16000,return_tensors='pt').input_features,language=lang,task='transcribe',max_new_tokens=48,num_beams=1,do_sample=False)
  print(json.dumps([v,lang,idx,p.batch_decode(tokens,skip_special_tokens=True)[0]],ensure_ascii=False),flush=True)
