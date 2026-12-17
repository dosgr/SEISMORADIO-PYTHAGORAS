from chrome import *
import sys
with sync_playwright() as pw:
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory='.'))
 threading.Thread(target=server.serve_forever,daemon=True).start()
 root='http://127.0.0.1:'+str(server.server_port)+'/app/'
 engine=sys.argv[1]
 b=getattr(pw,engine).launch(**(dict(executable_path=str(Path('chrome-headless-shell-linux64/chrome-headless-shell').resolve()),args=['--no-sandbox']) if engine=='chromium' else ({'firefox_user_prefs':{'media.cubeb.backend':'alsa','media.autoplay.default':0}} if engine=='firefox' else {})))
 print(engine,b.version,flush=True)
 p=b.new_page(service_workers='block',viewport={'width':390,'height':844},reduced_motion='reduce')
 p.set_default_timeout(20000)
 p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(root) else r.abort())
 p.on('pageerror',lambda e:print('ERROR',str(e)[:165],flush=True))
 p.goto(root+'en/?recordings=archive&engine=harmonia&channel=gaia-christmas-jazz',wait_until='domcontentloaded')
 p.wait_for_selector('#gRandom')
 data=p.evaluate("""async rows=>{
  const {plan}=await import('/app/src/harmonia/score.mjs')
  const {tree}=await import('/app/src/genesis/tree.mjs')
  const {renderOrchestraNote}=await import('/app/src/orchestra/orchestra-audio.mjs')
  const ids=[...document.querySelectorAll('#channel option')].slice(-5).map(e=>e.value)
  const out=[]
  for(const id of ids){
   const f=plan({id,rows,seed:835,edition:4,seconds:180}).frames[3]
   const c=new OfflineAudioContext(2,48000,24000),g=c.createGain();g.connect(c.destination)
   for(const n of f.notes)if(n.instrument==='resonator'&&n.time<2)renderOrchestraNote(c,n,n.time,{nodes:new Set(),dry:g,wet:c.createGain()})
   const b=await c.startRendering()
   out.push([id,b.getChannelData(0).reduce((a,x)=>Math.max(a,Math.abs(x)),0)])
   const host=document.createElement('div');host.style.cssText='width:380px;height:340px';document.body.append(host)
   tree(host,{phrase:f,start:0},.2,835,true,false);out.at(-1).push(host.firstChild.toDataURL().length);host.remove()
  }
  return out
 }""",json.load(open('qa/rows.json'))['priority'])
 print('OfflineAudioContext bells + canvas',data,flush=True)
 p.click('#play');p.click('[data-mode=autopilot]')
 p.wait_for_selector('#py-art canvas',timeout=16000)
 print(p.evaluate('document.querySelector("#gBpm").textContent'),flush=True)
 p.locator('#sea-window').screenshot(path='media/'+engine+'-390.png');b.close();server.shutdown()
