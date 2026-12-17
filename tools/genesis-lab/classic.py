from pathlib import Path
src=Path('dev/phrases.py').read_text()
src=src.replace('exec(src)',"""import os
program=os.environ.get('PROGRAM','original')
src=src.replace("program='original'","program=program").replace("with chrome() as p:", '''body=body.replace("const v=atlas.generatePhrase(state,meta.rows);","const v=atlas.generatePhrase(state,meta.rows);if(legacy==='Classic')v.phrase=(await import('/src/genesis/performance.mjs')).arrangeProgram(v.phrase,meta.program);")
assert 'arrangeProgram(v.phrase' in body
with chrome() as p:''')
src=src.replace("print(json.dumps([engine or 'Harmonia',id,v,ms", "print(json.dumps([engine or 'Harmonia',id,program,ms")
src=src.replace("for id,v,engine in jobs[int(sys.argv[2])::int(sys.argv[3])][:1 if len(sys.argv)>4 else None]:","for id,v,engine in jobs[-5:]:")
exec(src)""")
exec(src)
