from chrome import *
with sync_playwright() as pw:
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory='.'))
 threading.Thread(target=server.serve_forever,daemon=True).start()
 root='http://127.0.0.1:'+str(server.server_port)+'/tmp/mock/winter/'
 for engine in ['chromium']:
  try:
   b=getattr(pw,engine).launch(**(dict(executable_path=str(Path('chrome-headless-shell-linux64/chrome-headless-shell').resolve()),args=['--no-sandbox']) if engine=='chromium' else {}))
   print(engine,b.version,flush=True)
   p=b.new_page(service_workers='block',viewport={'width':390,'height':844},reduced_motion='reduce')
   p.set_default_timeout(30000)
   p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(root) else r.abort())
   p.on('pageerror',lambda e:print('ERROR',str(e)[:165],flush=True))
   p.on('console',lambda msg:print(msg.type,msg.text[:120],flush=True) if msg.type=='error' else None)
   p.route('**/src/app.js*',lambda r:r.fulfill(response=r.fetch(),body=Path('tmp/mock/winter/src/app.js').read_text()+'\nwindow.qaAudio=audio;'))
   p.goto(root+'en/?recordings=archive&engine=harmonia&channel=gaia-christmas-jazz',wait_until='domcontentloaded')
   p.click('#play');p.click('[data-mode=autopilot]');p.wait_for_timeout(5000);print('live',p.evaluate('[qaAudio.playing,qaAudio.hError,qaAudio.context?.state,qaAudio.context?.currentTime,qaAudio.rows.length,qaAudio.hScore?.meta.id]'),flush=True);p.wait_for_selector('#py-art canvas')
   p.wait_for_timeout(1400)
   print(p.evaluate('''()=>[document.title,document.documentElement.scrollWidth,{...document.querySelector("#py-art canvas").dataset},document.querySelector("#gBpm").textContent]'''),flush=True)
   p.locator('#sea-window').screenshot(path='tmp/'+engine+'-390.png')
   p.click('[data-mode=radio]');p.click('#play')
   p.click('#genesis summary');p.select_option('#gVoice','f1');p.click('#gPreview')
   p.wait_for_function('!document.querySelector("#gPreview").disabled')
   print('Preview',p.text_content('#gStatus'),flush=True)
   b.close()
  except Exception as e:print(str(e)[:700],flush=True)
 server.shutdown()
