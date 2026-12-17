# SPDX-License-Identifier: AGPL-3.0-only
from chrome import *
import shutil,csv
root=Path('tmp/instrument')
if not root.exists():shutil.copytree('app',root)
os.environ.update(SITE=str(root),BLOCK_SW='1')
for name,a,b in [
 ('genesis/iris','async function load(id){','return banks.get(id)'),
 ('genesis/chiaki','async function sing({syllables,greek,quality}){','const tok=[]'),
 ('harmonia/phoni-el','const k=syllables.length','const text=syllables'),
 ('harmonia/phoni','async function synth({voice,syllables}){','const tokens=[0]')]:
 file=Path('src/'+name+'.mjs')
 t=(Path('app')/file).read_text()
 assert a in t and b in t
 (root/file).write_text(t.replace(a,a+';const fromTime=performance.now();').replace(b,'self.setup=(self.setup||0)+performance.now()-fromTime;'+b))
for name in ['genesis/worker','genesis/chiaki','harmonia/phoni']:
 f=root/('src/'+name+'.mjs')
 if name=='genesis/worker':shutil.copyfile(Path('app/src/genesis/worker.mjs'),f)
 f.write_text(f.read_text().replace("({data})=>{","({data})=>{self.setup=0;self.begin=performance.now();")+"""
const native=self.postMessage.bind(self)
self.postMessage=(d,...args)=>native({...d,setup:self.setup,worker:performance.now()-self.begin},...args)
""")
(root/'src/genesis/ui.mjs').write_text(Path('app/src/genesis/ui.mjs').read_text().replace('note:[62,65','note:self.shift+[62,65'))
with open('qa/setup.csv','w') as f:
 w=csv.writer(f);w.writerow(['voice','test','load_ms','other_worker_ms','parts','wall_to_schedule_ms'])
 for v in 'f1 f2 m1 m2 duet choir chiaki hf1 hm2 auto af_heart am_michael bf_emma bm_george'.split():
  with chrome() as p:
   p.set_default_timeout(120000)
   p.add_init_script('''self.out=[];const post=Worker.prototype.postMessage;Worker.prototype.postMessage=function(d,...a){if(d?.syllables){this.addEventListener('message',e=>out.push([e.data.setup,e.data.worker]),{once:true})}return post.call(this,d,...a)}
   const S=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){self.done=performance.now();return S.apply(this,args)}''')
   p.goto(p.url.split('/widgets')[0]+'/?recordings=archive&engine=harmonia',wait_until='domcontentloaded')
   p.click('#genesis summary');p.select_option('#gVoice',v if v!='auto' else '')
   for j in [0,1]:
    p.evaluate('j=>{self.out=[];self.shift=j;self.done=0;self.begin=performance.now();document.querySelector("#gPreview").click()}',j)
    p.wait_for_function('!document.querySelector("#gPreview").disabled')
    out,dt=p.evaluate('[out,done-begin]')
    print(v,j,out,dt,flush=True)
    assert dt>0 and out
    w.writerow([v,['cold','resident +1'][j],round(sum(x for x,y in out),2),round(sum(y-x for x,y in out),2),len(out),round(dt,2)])
    f.flush()
