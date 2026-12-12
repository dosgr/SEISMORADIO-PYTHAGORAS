from check import *
import sys,json,time
lang=sys.argv[1]
with sync_playwright() as p:
 b=launch(p,'chromium');page=b.new_page(viewport={'width':1360,'height':1000})
 page.on('pageerror',lambda e: print('ERROR',e,flush=True))
 page.on('console',lambda m:print(m.text[:160],flush=True) if m.type in ['error','warning'] and not 'net::ERR' in m.text else None)
 page.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1') else r.abort())
 page.add_init_script("""window.clips=[];const start0=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&b.duration>2.65&&[22050,24000].includes(b.sampleRate)){let x=b.getChannelData(0);clips.push([args[0],b.duration,b.sampleRate,Math.max(...x.subarray(0,80000))])}return start0.apply(this,args)}""")
 if lang=='en':
  page.goto('http://127.0.0.1:8123/en/?recordings=archive&channel=gaia-song-rock')
  page.wait_for_selector('#g-star')
  print('selected',page.input_value('#channel'),flush=True)
  target='.gaia-live'
 else:
  page.goto('http://127.0.0.1:8123/widgets/radio.html?widget=songs&lang=el&channel=gaia-song-zeibekiko')
  print('selected',page.input_value('#channels'),page.locator('#channels option').count(),flush=True)
  target='#song-state'
 page.click('#play')
 t=time.time();prev=''
 for i in range(520):
  page.wait_for_timeout(1000)
  status=page.locator(target).text_content()
  if status!=prev:print(round(time.time()-t,1),status,flush=True);prev=status
  if 'unavailable' in status or 'μη διαθέσιμη' in status:break
  if page.locator(target).get_attribute('data-lyric'):
   page.locator(target).scroll_into_view_if_needed();page.screenshot(path='finalqa/'+lang+'-live.png')
   print('scheduled',page.evaluate('clips'),flush=True);break
 page.click('#play')
 b.close()
