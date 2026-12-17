from chrome import *
with chrome() as p:
 p.set_default_timeout(65000)
 p.route('**/src/app.js*',lambda r:r.fulfill(response=r.fetch(),body=Path('app/src/app.js').read_text()+'\nwindow.qaAudio=audio;'))
 p.goto(p.url.split('/widgets')[0]+'/?recordings=archive&engine=harmonia&channel=gaia-christmas-traditional',wait_until='domcontentloaded')
 p.click('#play');p.click('[data-mode=world]');p.wait_for_selector('#py-art canvas')
 for i in range(3):
  v=p.evaluate("""async()=>{const f=qaAudio.produced.at(-1),{tree}=await import('/src/genesis/tree.mjs')
   let notes=[...f.phrase.notes],r=document.querySelector('#py-art canvas')
   const seed=Number(r.dataset.seed)
   async function render(shift=0,energy=0,salt=0){
    const mount=document.createElement('div')
    mount.style.cssText='width:640px;height:420px;position:absolute;left:-2000px'
    document.body.append(mount)
    const frame={...f,start:0,phrase:{...f.phrase,mapping:{...f.phrase.mapping,energy},notes:[{pitch:64+shift,velocity:85,time:0,duration:3,instrument:'piano'}]}}
    tree(mount,frame,0,seed+salt,false,false)
    await new Promise(ok=>setTimeout(ok,170))
    tree(mount,frame,.18,seed+salt,false,false)
    const x=mount.firstChild.getContext('2d').getImageData(0,0,640,420).data
    mount.remove();return x
   }
   const x=await render()
   const diff=y=>y.reduce((a,v,i)=>a+(v!==x[i]),0)
   return [seed,diff(await render()),diff(await render(4)),diff(await render(0,1)),diff(await render(0,0,13))]
  }""")
  print(v,flush=True)
  assert v[1]==0 and min(v[2:])>0
  if i<2:
   g=p.evaluate('qaAudio.generation')
   p.click('#gRandom');p.wait_for_function('g=>qaAudio.generation>g',arg=g)
   p.wait_for_timeout(900)
