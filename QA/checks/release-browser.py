from check import *
import json
with sync_playwright() as p:
 b=launch(p,'chromium')
 page=b.new_page(viewport={'width':1400,'height':1000})
 page.on('pageerror',lambda e: print('ERROR',e,flush=True))
 root='http://127.0.0.1:8123/'
 page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(root) else r.abort())
 page.goto(root+'widgets/?lang=el')
 assert page.locator('#type option:enabled').count()==12
 page.select_option('#type','songs');page.select_option('#channel','gaia-song-entechno')
 frame=page.frame_locator('#preview iframe')
 frame.locator('#song-state').wait_for()
 assert frame.locator('#channels option').count()==27
 print('builder',page.input_value('#code'),flush=True)
 page.screenshot(path='finalqa/builder-songs.png')
 page.select_option('#type','full')
 frame.locator('#g-star').wait_for()
 assert frame.locator('#channel [data-gaia=songs] option').count()==27
 print('Full player with 27 song choices OK',flush=True)
 page.goto(root+'?recordings=archive');page.wait_for_selector('#g-star')
 page.wait_for_timeout(1600);page.screenshot(path='finalqa/home.png')
 print('home',page.evaluate('document.documentElement.scrollWidth'),flush=True)
 page.select_option('#channel','gaia-grand')
 page.locator('.gaia label select').select_option('el')
 assert page.locator('.gaia-live').is_visible()
 assert '74 MB' in page.locator('.gaia-live').inner_text()
 print('Grand Greek opt-in',page.locator('.gaia-live').inner_text(),flush=True)
 page.set_viewport_size({'width':360,'height':820});page.wait_for_timeout(800)
 page.locator('.gaia-score').scroll_into_view_if_needed();page.screenshot(path='finalqa/mobile-grand.png')
 print('mobile width',page.evaluate('document.documentElement.scrollWidth'),flush=True)
 page.route('**/greek.onnx',lambda r:r.abort())
 page.click('#play')
 page.wait_for_function("document.querySelector('.gaia-live').textContent.includes('μη διαθέσιμη')",timeout=30000)
 print('model unavailable',page.locator('.gaia-live').inner_text(),page.locator('#engine-state').inner_text(),flush=True)
 page.select_option('#channel','symphony')
 page.wait_for_timeout(3200);print('exit',page.locator('#engine-state').inner_text(),page.locator('#track-name').inner_text(),flush=True)
 b.close()
