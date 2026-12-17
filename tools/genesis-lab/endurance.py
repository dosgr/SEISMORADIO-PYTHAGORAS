from chrome import *
with chrome() as p:
 p.set_default_timeout(120000)
 rows=json.load(open('qa/rows.json'))['priority']
 for i,id in enumerate(['ambient','space','chimes','sleep','focus','meditation','gaia-song-zeibekiko','gaia-song-rock']):
  t=time.monotonic()
  result=p.evaluate("""async ([rows,id,i])=>{
  localStorage.setItem('genesis.singer','m2')
  const {render}=await import('/src/harmonia/sound.mjs')
  const {stats}=await render({id,rows,q:0,seed:437+i,seconds:900,edition:4,program:'original'},new AbortController().signal)
  return [stats.seconds,stats.peak,stats.rms,stats.frames,stats.lines]
  }""",[rows,id,i])
  print(json.dumps([id,round(time.monotonic()-t,2),result]),flush=True)
