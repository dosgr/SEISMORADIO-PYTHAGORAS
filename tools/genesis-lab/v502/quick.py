import serve
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
chrome=__import__('os').environ['CHROME']
url=f'http://127.0.0.1:{serve.sv.server_port}/app/'
def init(p):
 p.set_default_timeout(35000)
 p.on('pageerror',lambda e:print('ERR',e,e.stack[:300],flush=True))
 p.route('**/src/app.js*',lambda r:r.fulfill(response=r.fetch(),body=Path('app/src/app.js').read_text()+'\nwindow.a=audio;'))
 p.goto(url+'?recordings=archive&engine=harmonia&channel=gaia-christmas-songs',wait_until='domcontentloaded');p.wait_for_function('window.a!==undefined')
if __name__=='__main__':
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=chrome,args=['--no-sandbox'])
  p=b.new_page(viewport=dict(width=390,height=844),has_touch=True)
  req=[];p.on('request',lambda r:req.append(r.url) if r.url.endswith(('.onnx','.bin','.wasm')) else None)
  init(p);p.locator('#play').scroll_into_view_if_needed()
  p.screenshot(path='shots/mobile.png')
  print(p.evaluate('[document.querySelector("#play").getBoundingClientRect(),document.querySelector("#stationButton").innerText,document.querySelector("#aiToggle").innerText]'))
  p.tap('#play');p.wait_for_function('a.produced.length>0')
  print('start',req,p.evaluate('[a.playing,a.hScore.vocal.lines.length,a.hStartMs]'))
  p.evaluate("localStorage.setItem('genesis.singer','f1')")
  p.tap('#aiToggle');p.wait_for_function('a.gaiaProgress?.done>0');print(p.evaluate('a.gaiaProgress'))
  p.tap('#stationButton');print(p.locator('[data-station]').count())
  p.screenshot(path='shots/menu.png')
  p.keyboard.press('Escape');p.tap('#aiToggle');p.tap('#play')
  print(p.evaluate('[a.playing, a.aiEnabled]'))
