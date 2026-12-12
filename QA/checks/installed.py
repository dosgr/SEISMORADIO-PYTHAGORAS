from check import *
import json
with sync_playwright() as p:
 b=launch(p,'chromium');page=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
 page.on('pageerror',lambda e: print('ERROR',e,flush=True))
 root='http://127.0.0.1:8123/'
 page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(root) else r.abort())
 for lang in ['EL','EN']:
  page.goto(root+'docs/GAIA-'+lang+'.html')
  assert page.locator('#install').count()==1
 page.goto(root+'?recordings=archive&channel=gaia-song-laiko')
 page.wait_for_selector('#g-star');print(page.locator('#channel [data-gaia=songs] option').count(),'song options')
 page.click('#play')
 page.wait_for_function("document.querySelector('.gaia-live')?.dataset.lyric",timeout=115000)
 print('LIVE',page.locator('.gaia-live').inner_text(),flush=True)
 page.locator('.gaia-live').scroll_into_view_if_needed();page.screenshot(path='finalqa/installed-el.png')
 page.click('#play')
 page.select_option('#music-engine','classic');page.select_option('#channel','bouzouki');page.click('#play');page.wait_for_timeout(3500)
 print('classic',page.locator('#track-name').inner_text(),page.locator('#engine-state').inner_text(),'width',page.evaluate('document.documentElement.scrollWidth'))
 b.close()
