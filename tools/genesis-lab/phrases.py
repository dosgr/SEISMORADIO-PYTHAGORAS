from pathlib import Path
src=Path('dev/render.py').read_text()
src=src.replace("if mode=='atlas':","if mode in ('atlas','paired'):").replace("with chrome() as p:",'''body=body.replace("rate*6","Math.ceil(rate*length)").replace(" const s=plan(meta),rate", """ const s=plan(meta),chosen=s.frames.find(x=>x.line>=0)||s.frames[3]
 let length=chosen.duration
 if(legacy){
 if(s.p){
 const {compose,songDesign}=await import('/src/gaia/score.mjs'),{song,layout}=await import('/src/gaia/lyrics.mjs')
 length=compose(s.p,meta.rows,3,meta.seed,'original',s.p.language?{score:song(meta.seed,s.p.language,s.p.language==='el',songDesign(s.p)),at:layout.findIndex(f=>f.line>=0)}:null).duration
 }else{
 const a=await import(legacy==='Classic'?'/src/phrase-score.mjs':'/src/orchestra/atlas.mjs')
 length=a.generatePhrase(a.createState(meta.seed,meta.id,meta.program),meta.rows).phrase.duration
 }}
 const rate""").replace("while(offset<6)","while(offset<length-.001)")
with chrome() as p:''')
src=src.replace(" for id,v,engine in jobs:", " for id,v,engine in jobs[int(sys.argv[2])::int(sys.argv[3])][:1 if len(sys.argv)>4 else None]:")
src=src.replace("if mode in ('atlas','paired'):jobs=jobs[-len(ids):]","if mode=='atlas':jobs=jobs[-len(ids):]\n if mode=='paired':jobs=jobs[:-len(ids)]")
exec(src)
