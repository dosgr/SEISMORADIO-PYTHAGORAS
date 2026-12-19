from suite import *
from urllib.parse import urlparse
with sync_playwright() as pw:
 b=openbrowser(pw,'chromium')
 c=b.new_context(ignore_https_errors=True,service_workers='block',viewport=dict(width=1200,height=1500));c.add_init_script(meter)
 c.set_default_timeout(40000)
 p=c.new_page();err=[];net=[];models=[];monitor(p,err,net,models)
 p.goto(base+'examples.html');p.wait_for_function('document.querySelector("gaia-radio")?.shadowRoot?.querySelector("iframe")')
 for i in range(2):
  if i:p.reload()
  for frame in p.locator('iframe').all():frame.scroll_into_view_if_needed()
  p.wait_for_timeout(1200)
  fs=[f for f in p.frames if 'radio.html?' in f.url]
  print('examples',i,len(fs),[f.inner_text('#title') for f in fs])
  assert len(fs)==3
  for f in fs:f.click('#play')
  for f in fs:f.wait_for_function('m.hits>4')
  print('simultaneous', [f.evaluate('m') for f in fs])
  for f in fs:f.click('#play')
  p.evaluate('''()=>{const el=document.querySelector('gaia-radio');el.remove();document.body.prepend(el)}''')
  p.wait_for_timeout(500);assert p.locator('gaia-radio iframe').count()==1
  print('reattached',p.locator('gaia-radio iframe').count(),err,net)
 print('SDK',err,net,models)
 p.close()
 p=c.new_page();p.goto(base);p.wait_for_selector('#type')
 # Detached preview avoids thousands of subframe requests in exhaustive serialization checks.
 print('matrix',p.evaluate("""()=>{
 const by=k=>document.getElementById(k), set=(k,v)=>{by(k).value=v;by(k).dispatchEvent(new Event('change',{bubbles:true}))}
 by('preview').replaceChildren=()=>{}
 const data={},errors=[]
 for(const k of Array.from(by('type').options,x=>x.value)){
 set('type',k);let n=0
 for(const field of ['group','channel','lang','size','skin','engine','lock','motion','format']){
 if(by(field).parentElement.hidden)continue
 for(const v of Array.from(by(field).options).filter(x=>!x.disabled).map(x=>x.value)){
 set(field,v)
 const t=document.createElement('template');t.innerHTML=by('code').value
 const el=t.content.querySelector('iframe,gaia-radio,img')
 if(!el||!el.getAttribute('src'))throw Error(k+field+v)
 const u=new URL(el.getAttribute('src'))
 if(k!=='sticker'){
 if(u.searchParams.get('widget')!==k||u.searchParams.get('lang')!==by('lang').value||u.searchParams.get('channel')!==by('channel').value||!by('channel').value)errors.push([k,field,v])
 }else if(!u.pathname.endsWith('.svg'))errors.push([k,field,v])
 n++
 }
 if(field==='group')set('group',k==='fauna'?'animals':'all')
 }
 data[k]=n
 }
 return {data,errors}
 }"""))
 p.close()
 for k in ['mini','radio','seismic','voices','fauna','nature','songs','geometry','earth','player','full']:
  p=c.new_page();err=[];net=[];models=[];monitor(p,err,net,models)
  u=base+('embed.php' if k in types[8:] else 'radio.html')+'?widget='+k+'&lang=el&recordings=archive'
  if k=='radio':u+='&engine=classic&lock=1'
  if k=='fauna':u+='&group=birds'
  if k in ['nature','voices']:u+='&group='+k
  p.goto(u,wait_until='domcontentloaded')
  for i in range(2):
   if i:p.reload(wait_until='domcontentloaded')
   if k=='seismic':p.wait_for_selector('#stations p')
   elif k in types[8:]:p.wait_for_selector('#aiToggle',state='attached')
   else:p.wait_for_function('document.querySelector("#title").textContent')
  if k in ['geometry','earth','player','radio','songs']:
   if k=='songs':p.evaluate("localStorage.setItem('genesis.ai501:/','1');localStorage.setItem('genesis.singer','f1')")
   if k=='radio':
    assert not p.is_visible('#channels')
    p.route('**/bridge.mjs',lambda r:(time.sleep(.4),r.continue_()))
    p.evaluate('document.querySelector("#play").click();document.querySelector("#play").click()')
   else:p.click('#play')
   p.wait_for_function('m.hits>5')
   if k in ['geometry','earth','player']:
    el=p.locator('#py-art' if k=='geometry' else '#radio-visual')
    el.scroll_into_view_if_needed();a=el.screenshot();p.wait_for_timeout(1000);z=el.screenshot()
    print('motion',k,len(a),len(z),a!=z)
   if k=='songs':
    p.wait_for_selector('#song-state:visible');p.wait_for_timeout(1800);print('opt-in',p.inner_text('#song-state'),models)
   assert p.evaluate('m.contexts')==1
  print('reload',k,p.evaluate('m'),err,net)
  p.close()
 b.close()
