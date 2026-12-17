from chrome import *
with chrome() as p:
 base=p.url.split('/widgets')[0]
 p.set_default_timeout(35000)
 for l in ['el','en']:
  p.goto(base+'/widgets/?lang='+l,wait_until='domcontentloaded')
  p.wait_for_selector('#type')
  for k in p.eval_on_selector('#type','e=>Array.from(e.options,x=>x.value)'):
   p.select_option('#type',k);p.wait_for_timeout(500);code=p.input_value('#code')
   assert '<iframe' in code or '<img' in code or '<gaia-radio' in code
   print(l,k,len(code),flush=True)
 p.add_init_script('Object.defineProperty(navigator,"onLine",{get:()=>false})')
 p.goto(base+'/widgets/radio.html?widget=mini&lang=en&engine=atlas&channel=ambient',wait_until='domcontentloaded')
 p.click('#play');p.wait_for_function('document.querySelector("#state").textContent==="Playing"')
 print('mini player',p.text_content('#state'),flush=True)
