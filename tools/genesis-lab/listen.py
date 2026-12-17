from pathlib import Path
import json,hashlib,zipfile,wave
from playwright.sync_api import sync_playwright
import os
base=Path('listening')
cases=Path('dev/cases.txt').read_text().splitlines()+['The wind is calling','Moon on the water dance with me']
names={'chiaki':'CHiAKi · 1.8','auto':'v4 · Auto','hf1':'Iris F1 + v4','hm2':'Iris M2 + v4','f1':'Iris F1','m2':'Iris M2','f2':'Iris F2','m1':'Iris M1','af_heart':'Heart','bf_emma':'Emma','am_michael':'Michael','bm_george':'George','duet':'Iris Duo'}
(base/'CHiAKi-terms.txt').write_bytes(Path('app/src/genesis/voices/chiaki-1.8/terms.txt').read_bytes())
groups=[]
for song,txt in [('zeibekiko','EL · Ζεϊμπέκικο'),('rock','EN · Rock')]:
 groups.append([txt+' / 03:00',[[names[v],'gaia-song-'+song+'-'+v] for v in ['chiaki','hf1','hm2','f1','m2','duet'] if song=='zeibekiko' or not v.startswith('h')]])
for i,t in enumerate(cases):groups.append([str(i+1).zfill(2)+' · '+t,[[n,f'{k}-{i:02}'] for k,n in names.items() if k!='duet']])
html="""<!doctype html><html lang="el"><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>GENESIS • Listening Room</title>
<style>body{background:#071823;color:#eff8ff;font:16px/1.5 system-ui;margin:4vw auto;padding:0 5%;max-width:920px}h1{font-size:clamp(28px,5vw,54px);line-height:1.04;letter-spacing:-.04em;margin:.4em 0}small,a,label{color:#7fe3d2}button,select{background:#12374a;color:white;font:inherit;border:1px solid #47707f;padding:10px;border-radius:9px;max-width:100%}button{cursor:pointer}button.active{background:#84e3cf;color:#052332}section{border-block:1px solid #31515e;padding:22px 0;margin:20px 0}audio{width:100%;margin:16px 0}nav,footer{display:flex;flex-wrap:wrap;gap:8px}p{color:#bdd1dc}label{display:grid;gap:5px}a{margin-right:16px}</style>
<small>SEISMORADIO PYTHAGORAS ∞　 /　 GAIA GENESIS　 •　 RC 02</small><h1>Εργαστήριο ακρόασης</h1>
<p>Vocal: CHiAKi (DiffSinger) 1.8 · Suzukaze Chiaki · <a href="CHiAKi-terms.txt">Όροι χρήσης</a><br>Τα ελληνικά της CHiAKi είναι πειραματικά. Αξιολόγησε πρώτα τη φράση 01 και το ζεϊμπέκικο.</p><p>Ίδια παρτιτούρα ανά ομάδα. Άλλαξε φωνή στο ίδιο χρονικό σημείο. Άρχισε με χαμηλή ένταση. Οι σύντομες φράσεις έχουν κανονικοποιηθεί ως προς την κορυφή. Η Iris είναι πειραματική. Οι επιλογές + v4 χρησιμοποιούν κοινή άρθρωση ανά γλώσσα και προφίλ.</p>
<select aria-label="Σύνθεση" id="group"></select><section><nav></nav><audio controls preload="metadata"></audio><div><a id="wave" download>WAV ↓</a><a id="mp" download>MP3 ↓</a></div></section>
<footer></footer><p>1 χαμηλή · 5 υψηλή. Αποθήκευσε το JSON πριν κλείσεις το παράθυρο.</p><button id="save">Εξαγωγή βαθμολογιών ↓</button><p><small>Developed in Greece — Powered by dOs.Gr · (ↄ) 2026–2027</small></p>
<script>const groups=DATA,$=s=>document.querySelector(s),g=$('#group'),a=$('audio'),votes={},nav=$('nav');let key
for(const [i,[t]] of groups.entries())g.add(new Option(t,i))
const fields=['Φυσικότητα','Προφορά','Ερμηνεία'].map((name,i)=>{const label=document.createElement('label'),s=document.createElement('select');label.textContent=name;label.append(s);$('footer').append(label);s.add(new Option('—',''));for(let v=1;v<=5;v++)s.add(new Option(v,v));s.onchange=()=>{(votes[key]??={})[name]=+s.value||null};return s})
function show(){a.pause();nav.replaceChildren();for(const [name,id] of groups[g.value][1]){const b=document.createElement('button');nav.append(b);b.textContent=name;b.onclick=()=>{const t=key?a.currentTime:0,run=!a.paused;key=id;for(const e of nav.children)e.classList.toggle('active',e===b);a.src=$('#mp').href='audio/'+id+'.mp3';$('#wave').href='audio/'+id+'.wav';a.onloadedmetadata=()=>{if(t<a.duration)a.currentTime=t};if(run)a.play();fields.forEach(s=>s.value=votes[id]?.[s.parentElement.firstChild.data]||'')}}key='';nav.firstChild.click()}
g.onchange=show;show();$('#save').onclick=()=>{const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(votes,null,2)],{type:'application/json'}));link.download='GENESIS-votes.json';link.click()}</script></html>"""
(base/'START.html').write_text(html.replace('DATA',json.dumps(groups,ensure_ascii=False)))
(base/'CREDITS.md').write_text(Path('GENESIS-RC2-Guide.md').read_text().split('## Rights')[1])
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME',str(Path('chrome-headless-shell-linux64/chrome-headless-shell').resolve())),args=['--no-sandbox'])
 p=b.new_page();p.goto((base/'START.html').resolve().as_uri());p.wait_for_function('document.querySelector("audio").duration>179');p.select_option('#group','2');p.click('nav button:nth-child(2)');p.wait_for_function('document.querySelector("audio").duration>0');p.select_option('footer select:first-of-type >> nth=0','4')
 with p.expect_download() as dl:p.click('#save')
 print(dl.value.path().read_text());b.close()
for _,ls in groups:
 for n,f in ls:
  with wave.open(str(base/'audio'/f)+'.wav') as w:assert w.getnframes()>8000
  assert (base/'audio'/(f+'.mp3')).stat().st_size>4000
files=sorted([f for f in base.rglob('*') if f.is_file() and f.name!='SHA256SUMS'])
(base/'SHA256SUMS').write_text(''.join(hashlib.sha256(f.read_bytes()).hexdigest()+'  '+str(f.relative_to(base))+'\n' for f in files))
with zipfile.ZipFile('GAIA-GENESIS-RC2-Listening.zip','w',zipfile.ZIP_DEFLATED,compresslevel=2) as z:
 for f in files+[base/'SHA256SUMS']:z.write(f,str(f.relative_to(base)))
with zipfile.ZipFile('GAIA-GENESIS-RC2-Listening.zip') as z:assert z.testzip()==None
print(len(files),'OK')
