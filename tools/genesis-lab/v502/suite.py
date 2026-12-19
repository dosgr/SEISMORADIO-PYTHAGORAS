import os,sys,time,json,re,traceback
from playwright.sync_api import sync_playwright
import subprocess,atexit
server=subprocess.Popen([sys.executable,'server.py'],stderr=open('server-'+sys.argv[1]+'.log','a'))
atexit.register(server.terminate);time.sleep(.4)
base='https://127.0.0.1:9460/widgets/'
ext='https://127.0.0.1:9461/'
types='sticker mini radio seismic voices fauna nature songs geometry earth player full'.split()
meter="""(()=>{
Object.defineProperty(navigator,'onLine',{get:()=>false});
window.m={hits:0,peak:0,contexts:0};
const old=AudioNode.prototype.connect;
AudioNode.prototype.connect=function(o,...other){
const ret=old.call(this,o,...other);
if(o===this.context.destination && this instanceof AnalyserNode){
m.contexts++;let buf=new Float32Array(256);setInterval(()=>{this.getFloatTimeDomainData(buf);const v=Math.max(...buf.map(Math.abs));m.peak=Math.max(m.peak,v);if(v>.0005)m.hits++},40)}
return ret}})()"""
def openbrowser(pw,name):
 return pw.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox']) if name=='chromium' else getattr(pw,name).launch()
def monitor(p,err,net,models):
 p.on('pageerror',lambda e:err.append('JS '+str(e)[:160]))
 p.on('console',lambda e:err.append('console '+e.text[:160]) if e.type=='error' else None)
 p.on('requestfailed',lambda r:net.append([r.failure,r.url[:125]]))
 p.on('response',lambda r:net.append([r.status,r.url[:125]]) if r.status>=400 else None)
 p.on('request',lambda r:models.append(r.url) if re.search(r'\.(onnx|wasm|bin)(\?|$)',r.url) else None)
def generate(p,k,l,fmt,engine):
 for a,v in [('type',k),('lang',l),('format',fmt),('skin','light' if l=='el' else 'dark'),('engine',engine)]:
  p.locator('#'+a).evaluate('(el,val)=>{el.value=val;el.dispatchEvent(new Event("change",{bubbles:true}))}',v)
 return p.input_value('#code')
def run(name,lang,chosen):
 with sync_playwright() as pw:
  b=openbrowser(pw,name)
  w=390 if lang=='el' else (768 if name=='webkit' else 1280)
  c=b.new_context(ignore_https_errors=True,viewport=dict(width=w,height=950),has_touch=w==390,service_workers='block')
  c.add_init_script(meter)
  builder=c.new_page();builder.set_default_timeout(12000)
  builder.goto(base+'?lang='+lang);builder.wait_for_selector('#type')
  for k in chosen:
   err=[];net=[];models=[]
   p=c.new_page();p.set_default_timeout(16000);monitor(p,err,net,models)
   fmt='component' if lang=='el' else 'iframe'
   engine='harmonia' if lang=='el' else 'atlas'
   d=dict(browser=name,version=b.version,widget=k,lang=lang,width=w,fmt=fmt,engine=engine,errors=err,network=net,models=models,status='FAIL')
   try:
    code=generate(builder,k,lang,fmt,engine)
    p.goto(ext);p.set_content('<!doctype html><meta charset="utf-8"><body>'+code+'</body>')
    if k=='sticker':
     p.wait_for_function('document.images[0]?.naturalWidth>0')
     assert p.locator('a').get_attribute('href').endswith('/en/' if lang=='en' else '9460/')
     assert not p.evaluate('m.contexts')
    else:
     p.wait_for_selector('iframe')
     f=p.locator('iframe').element_handle().content_frame()
     light=k in types[1:8]
     f.wait_for_selector('#title' if light else '#aiToggle',state='attached')
     f.wait_for_function('document.getElementById("title").textContent.length>0' if light else '!!document.querySelector("#stationButton")')
     assert f.evaluate('document.documentElement.lang')==lang
     d['layout']=f.evaluate('[innerWidth,document.documentElement.scrollWidth]')
     if k=='seismic':
      f.wait_for_selector('#stations p');d['rows']=f.locator('#stations p').count()
      assert not f.is_visible('#play') and f.evaluate('m.contexts===0&&!performance.getEntriesByType("resource").some(r=>r.name.includes("bridge.mjs"))')
     else:
      assert not f.evaluate('m.hits')
      if not light:assert f.get_attribute('#aiToggle','aria-checked')=='false'
      def tap():
       if w==390:f.tap('#play')
       else:f.click('#play')
      tap();f.wait_for_function('m.hits>3');d['signal']=f.evaluate('m')
      if k in ['geometry','earth','full','player']:d['canvas']=f.locator('canvas:visible').count()
      if name=='chromium':p.screenshot(path='shots/'+lang+'-'+k+'.png')
      tap();f.wait_for_timeout(650)
      d['paused']=f.evaluate('document.querySelector("#play").textContent.includes("▶")' if light else 'document.querySelector("#play").dataset.playing!=="true"')
      assert d['paused'],'pause'
      f.evaluate('m.hits=0');tap();f.wait_for_function('m.hits>4');d['resume']=True
      if light and f.is_visible('#channels') and f.locator('#channels option').count()>1:
       f.select_option('#channels',index=1);f.wait_for_timeout(500);f.evaluate('m.hits=0');f.wait_for_function('m.hits>4')
       assert f.evaluate('document.querySelector("#title").textContent===document.querySelector("#channels").selectedOptions[0].text')
       d['switch']=True
      if light:
       f.locator('#volume').press('ArrowLeft');assert float(f.input_value('#volume'))<.7
      assert f.evaluate('m.contexts')==1
    if name=='chromium' and k in ('sticker','seismic'):p.screenshot(path='shots/'+lang+'-'+k+'.png')
    assert not models
    assert not err
    d['status']='PASS'
   except Exception as e:
    d['reason']=str(e)[:300]+' '+traceback.format_exc().splitlines()[2][:130]
    try:
     d['debug']=f.evaluate('[m,document.body.innerText.slice(0,200)]');p.screenshot(path='shots/debug-'+name+lang+k+'.png',timeout=2000)
    except:pass
   print(json.dumps(d,ensure_ascii=False),flush=True);p.close()
  b.close()
if __name__=='__main__':run(sys.argv[1],sys.argv[2],sys.argv[3:] or types)
