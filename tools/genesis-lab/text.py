from chrome import *
with chrome() as p:
 print(p.evaluate("""async ([cases,rows])=>{
 const {personal}=await import('/src/harmonia/personal.mjs'),{words,scan,sheet}=await import('/src/harmonia/poesis.mjs'),{plan}=await import('/src/harmonia/score.mjs')
 let count=0,songs=0
 const extra=['αίμα παιδί ήλιος κοντά κι εγώ','Μαΐου προϋπόθεση νεράιδα καΐκι','μπάλα ντομάτα αγκαλιά φεγγάρι τσάι τζάμι αύριο εύκολο','Σ’ αγαπώ κι εγώ','Ο ήλιος στις 16/12/2026','Ο.Η.Ε. και η γη','Η μουσική και το rock','ΣΚΑΪ και ΕΡΤ','Αθήνα 2026']
 for(let text of [...cases,...extra]){
 try{const c=await personal(text,'el');console.log(text);const ipa=scan(text,'el',c.lex).map(x=>x.ipa).join('')
 if(!text.includes('Ο.Η.Ε.')&&!text.includes('γράμμα')&&/omikr|ˈita/.test(ipa))throw Error(ipa)
 }catch(e){return [text,String(e)]}
 }
 for(const v of ['αάΑΆ','εέΕΈ','ηήΗΉ','ιίΙΊ','οόΟΌ','υύΥΎ','ωώΩΏ']){
 for(const w of v)for(const p of ['',',','?','…','!','·','—','.',':',';','”','\\n'])for(let i=0;i<3;i++){
 const a=['γη','φως'];a.splice(i,0,w+p)
 const s=scan(a.join(' '),'el')
 if(s.length!==3||s[i].ipa.replace(/[ ˈ]/g,'')!=='aeiioio'['αεηιουω'.indexOf(v[0])])return ['fail',a,s]
 count++
 }}
 for(const n of [1,2,3,4,5,8,16,32,64,100])for(const complete of [false,true])for(const seconds of [180,300,600,900])for(const lang of ['el','en']){
 const text=Array.from({length:n},(_,i)=>lang==='el'?cases[i%12]:'The wind is calling').join('\\n')
 try{
 const custom=await personal(text,lang,complete),s=plan({id:lang==='el'?'gaia-song-zeibekiko':'gaia-song-rock',rows,custom,edition:4,seconds,seed:437})
 if(!complete&&sheet(s)!==text||!custom.lines.every(t=>s.frames.some(f=>f.lyric===t)))throw Error('lyric mismatch')
 songs++}catch(e){return [n,complete,seconds,lang,String(e)]}
 }
 return {count,songs,phrases:cases.length+extra.length}
 }""",[Path('dev/cases.txt').read_text().splitlines(),json.load(open('qa/rows.json'))['priority']]))
