from pathlib import Path
src=Path('dev/clips.py').read_text()
src=src.replace("texts=Path('dev/cases.txt').read_text().splitlines()+['The wind is calling','Moon on the water dance with me']", """texts=Path('dev/cases.txt').read_text().splitlines()[:8]+['Το γράμμα Ο.','Το γράμμα Η.','The wind is calling','Moon on the water dance with me']""")
src=src.replace('{route,isIris}', '{cast,isIris}').replace("const part=route({","const parts=cast([{").replace("},0,singer)","}],1,singer)").replace('const t=performance.now(),{pcm,rate}=','''const t=performance.now(),stacks=[]
 let rate
 for(const part of parts){
  const res=''').replace('worker.postMessage(part)})','''worker.postMessage(part)})
  stacks.push(res.pcm);rate=res.rate
 }
 const pcm=new Float32Array(Math.max(...stacks.map(x=>x.length)))
 for(const z of stacks)z.forEach((v,j)=>pcm[j]+=v/stacks.length)''')
src=src.replace("if i<17","if i<10").replace("audio/{k}-","audio/final-{k}-")
src=src.replace('for k in sys.argv[1:]:','for k in sys.argv[1:]:')
exec(src)
