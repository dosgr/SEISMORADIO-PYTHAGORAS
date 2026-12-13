from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json,subprocess
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox'])
 for lang in ['el','en']:
  for label in ['A','B']:
   p=b.new_page()
   p.goto('http://127.0.0.1:8123/dev/build.json')
   with p.expect_download(timeout=300000) as download:
    res=p.evaluate("""async ([lang,label])=>{
    const {song,lineParts}=await import('./src/gaia/lyrics.mjs'),{wav}=await import('./src/harmonia/sound.mjs')
    const {scan}=await import('./src/harmonia/poesis.mjs')
    const w=new Worker(label==='A'?'./src/gaia/neural/singer.mjs':'./src/harmonia/phoni.mjs',{type:'module'})
    let list=[],words=[]
    const v=song(0,lang,true)
    for(const i of [0,1,4,6]){
     const line=v.lines[i],part=lineParts(line)[0]
     words.push(line.text)
     if(lang==='el'&&label==='B'){
      const dict=await(await fetch('./src/gaia/neural/el-lexicon.json')).json()
      let ipa=line.words.map(x=>dict[x]).join(' ').replace(/iˈ([ae])/g,'jˈ$1')
      let pos=Array.from(ipa.matchAll(/[aeiou]/g),x=>x.index)
      if(pos.length!==6)throw Error(ipa)
      part.syllables.forEach((s,j)=>{s.ipa=ipa.slice(j?pos[j-1]+1:0,j===5?undefined:pos[j]+1);s.stress=s.ipa.includes('ˈ')})
     }
     if(label==='B'&&lang==='en')part.syllables.forEach((s,j)=>s.stress=j===2||j===5)
     const r=await new Promise((ok,no)=>{w.onmessage=e=>e.data.error?no(Error(e.data.error)):ok(e.data);w.onerror=e=>no(Error(e.message));w.postMessage({...part,id:i})})
     list.push(r.pcm)
    }
    w.terminate()
    const sampleRate=lang==='el'?22050:24000,buffer=new AudioBuffer({numberOfChannels:2,length:20*sampleRate,sampleRate})
    list.forEach((pcm,i)=>{for(let k=0;k<2;k++)buffer.copyToChannel(pcm,k,i*5*sampleRate)})
    const a=document.createElement('a');a.href=URL.createObjectURL(wav(buffer));a.download='audio.wav';a.click()
    return {words,lengths:list.map(x=>x.length/sampleRate)}
    }""",[lang,label])
   print(lang,label,res,flush=True)
   dst=Path('AB')/(lang+'-'+label)
   dst.with_suffix('.txt').write_text('\n'.join(res['words']))
   subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(download.value.path()),'-af','loudnorm=I=-21:TP=-2.5:LRA=11:linear=true','-ar','44100','-c:a','libmp3lame','-b:a','192k',str(dst.with_suffix('.mp3'))],check=True)
   p.close()
 b.close()
