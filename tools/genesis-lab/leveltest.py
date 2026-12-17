from pathlib import Path
src=Path('dev/render.py').read_text()
k=src.index('with chrome() as p:')
src=src[:k]+'''body=body.replace("rate*6","Math.ceil(rate*length)").replace(" const s=plan(meta),rate", """ const s=plan(meta),chosen=s.frames.find(x=>x.line>=0)||s.frames[3]
 let length=chosen.duration
 if(legacy){
 const a=await import('/src/phrase-score.mjs')
 length=a.generatePhrase(a.createState(meta.seed,meta.id,meta.program),meta.rows).phrase.duration/meta.speed
 }
 const rate""").replace("while(offset<6)","while(offset<length-.001)")
body=body.replace("s.frames.push({...v.phrase,offset})","s.frames.push({...(await import('/src/genesis/select.mjs')).adjust(v.phrase,meta.speed),offset})").replace("audio.input.connect(high).connect(new AudioWorkletNode(c,'earth-master',{outputChannelCount:[2]})).connect(c.destination)","audio.outputTrim=c.createGain();audio.outputTrim.gain.value=audio.plus20?1.2:1;audio.input.connect(high).connect(new AudioWorkletNode(c,'earth-master',{outputChannelCount:[2]})).connect(audio.outputTrim).connect(c.destination)")
body=body[:body.index("let peak=0")]+"""return {buffer,stats:{length}}"""
'''+src[k:]
src=src.replace("edition=4,seconds=180","edition=4,speed=2**.5,seconds=180").replace(" for id,v,engine in jobs:", " for id,v,engine in jobs[int(sys.argv[2]):min(int(sys.argv[2])+22,132)]:")
exec(src)
