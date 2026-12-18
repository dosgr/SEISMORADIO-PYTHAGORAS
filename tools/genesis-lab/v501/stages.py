from quick import *
import json
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=chrome,args=['--no-sandbox'])
 p=b.new_page(service_workers='block');p.on('console',lambda msg:print(msg.text,flush=True) if msg.text.startswith('PROFILE') else None)
 def measure(r):
  path=r.request.url.split('/app/')[-1].split('?')[0];s=Path('app',path).read_text()
  if 'ort.wasm.min.mjs' in s:
   s+="""
const old=ort.InferenceSession.create.bind(ort.InferenceSession)
ort.InferenceSession.create=async function(x,...args){
 const t=performance.now(),sess=await old(x,...args)
 console.log('PROFILE session',x.byteLength,performance.now()-t)
 const fn=sess.run.bind(sess)
 sess.run=async(...args)=>{const t=performance.now(),out=await fn(...args);console.log('PROFILE run',x.byteLength,performance.now()-t);return out}
 return sess
}
"""
  s+="""
const original=Response.prototype.arrayBuffer
Response.prototype.arrayBuffer=async function(){const t=performance.now(),v=await original.call(this);if(v.byteLength>5000)console.log('PROFILE response-body',v.byteLength,performance.now()-t);return v}
"""
  r.fulfill(response=r.fetch(),body=s)
 for name in ['genesis/chiaki','harmonia/phoni','genesis/worker']:p.route('**/src/'+name+'.mjs',measure)
 init(p);p.set_default_timeout(50000);p.click('#aiToggle');p.click('#genesis summary')
 for v in ['f1','','af_heart','chiaki']:
  p.select_option('#gVoice',v);print('PROFILE voice',v or 'auto',flush=True)
  p.click('#gPreview');p.wait_for_function('!document.querySelector("#gPreview").disabled')
  print(p.inner_text('#gStatus'),flush=True)
