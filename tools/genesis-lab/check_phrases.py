from chrome import *
with chrome() as p:
 data=p.evaluate("""async cases=>{
 const {scan}=await import('/src/harmonia/poesis.mjs'),{personal}=await import('/src/harmonia/personal.mjs'),{iris}=await import('/src/genesis/iris.mjs'),{phraseVoice}=await import('/src/genesis/articulation.mjs')
 let result=[]
 for(const text of cases){
 const lang=text.startsWith('The')?'en':'el'
 const l=await personal(text,lang),sy=scan(text,lang,l.lex).map((s,i)=>({...s,note:[62,65,67,65,64,62][i%6],beats:.42}))
 const {pcm,rate}=await iris({bank:'f1',syllables:sy})
 const c=new OfflineAudioContext(1,rate*6,rate),b=c.createBuffer(1,pcm.length,rate)
 b.beats=sy.map(x=>x.beats);b.copyToChannel(pcm,0)
 const source=c.createBufferSource();source.buffer=phraseVoice(c,b,1,5.9,-2);source.connect(c.destination);source.start()
 const a=(await c.startRendering()).getChannelData(0)
 const peak=a.reduce((s,x)=>Math.max(s,Math.abs(x)),0)
 if(!(peak>.02&&peak<1))throw Error('output')
 result.push([text,sy.map(s=>s.ipa),source.buffer.duration,peak])
 }
 return result
}""",Path('dev/cases.txt').read_text().splitlines()[:8]+['Το γράμμα Ο.','Το γράμμα Η.','The wind is calling'])
 print(json.dumps(data,ensure_ascii=False))
