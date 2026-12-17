from chrome import *
with chrome() as p:
 p.set_default_timeout(100000)
 p.add_init_script("""window.starts=[];const S=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){
 const z=this.buffer.getChannelData(0);let peak=0;for(let i=0;i<z.length;i++)peak=Math.max(peak,Math.abs(z[i]))
 window.starts.push([this.buffer.duration,peak,this.playbackRate.value]);return S.apply(this,args)}""")
 base=p.url.split('/widgets')[0]+'/'
 for lang in ['','en/']:
  p.goto(base+lang+'?recordings=archive&engine=harmonia',wait_until='domcontentloaded')
  p.click('#genesis summary')
  if not lang:
   assert p.input_value('#volume')=='1' and p.input_value('#gTempo')=='4' and p.input_value('#gVoiceTempo')=='0' and p.get_attribute('#boost20','aria-pressed')=='true'
   p.click('#boost20')
   p.evaluate('''()=>{for(const [id,v] of [['gTempo',1.5],['gVoiceTempo',-2.5],['volume',.6]]){const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input'))}}''')
   p.reload(wait_until='domcontentloaded');p.click('#genesis summary')
   assert p.input_value('#volume')=='0.6' and p.input_value('#gTempo')=='1.5' and p.input_value('#gVoiceTempo')=='-2.5' and p.get_attribute('#boost20','aria-pressed')=='false'
   p.click('#boost20')
  for width in [360,390,768,1440]:
   p.set_viewport_size(dict(width=width,height=820))
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
  print('UI OK',lang,flush=True)
  for v in ['f1','duet','choir','chiaki','f2','m1','m2','hf1','hm2','','af_heart','am_michael','bf_emma','bm_george']:
   p.select_option('#gVoice',v)
   ds=[]
   for n in [-4,0,4]:
    p.evaluate('''n=>{starts=[];let e=document.querySelector('#gVoiceTempo');e.value=n;e.dispatchEvent(new Event('input'));document.querySelector('#gPreview').click()}''',n)
    p.wait_for_function('!document.querySelector("#gPreview").disabled')
    a=p.evaluate('starts');assert a and all(x[1]>.0001 and x[2]==1 for x in a),(v,n,a,p.text_content('#gStatus'))
    ds.append(a)
   assert ds[0][0][0]>ds[1][0][0]>ds[2][0][0]
   print(json.dumps([lang,v,ds]),flush=True)
