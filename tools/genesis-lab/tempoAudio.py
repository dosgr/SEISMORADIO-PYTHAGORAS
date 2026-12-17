from pathlib import Path
src=Path('dev/render.py').read_text()
src=src.replace("if mode=='atlas':","if mode in ('atlas','paired'):").replace("with chrome() as p:",'''body=body.replace("rate*6","Math.ceil(rate*length)").replace(" const s=plan(meta),rate", """ const s=plan(meta),chosen=s.frames.find(x=>x.line>=0)||s.frames[3]
 let length=chosen.duration
 if(legacy){
 const gen=await import(legacy==='Classic'?'/src/phrase-score.mjs':'/src/orchestra/atlas.mjs')
 length=gen.generatePhrase(gen.createState(meta.seed,meta.id,meta.program),meta.rows).phrase.duration/meta.speed
 }
 const rate""").replace("while(offset<6)","while(offset<length-.001)").replace("s.frames.push({...v.phrase,offset})","s.frames.push({...adjust(v.phrase,meta.speed),offset})").replace("offset+=v.phrase.duration","offset+=v.phrase.duration/meta.speed")
with chrome() as p:''')
src=src.replace("const {trim}=await", "const {adjust}=await import('/src/genesis/select.mjs');const {trim}=await")
src=src.replace(" for id,v,engine in jobs:", """ for v in range(-8,17):
  engine=sys.argv[1]
  id='symphony' if engine=='Classic' else 'jazz' if engine=='Atlas' else 'gaia-christmas-traditional'
  if engine=='Harmonia':engine=''
  speed=2**(v/(16 if v>0 else 32))""").replace("q=1,edition=4","q=1,speed=speed,edition=4").replace("),v,engine,mode=='long'", "), 'f1',engine,mode=='long'").replace("id,v,ms,loud", "id,v/2,ms,loud")
exec(src)
