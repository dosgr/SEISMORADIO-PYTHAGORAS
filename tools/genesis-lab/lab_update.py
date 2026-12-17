from pathlib import Path
p=Path('dev/listen.py')
s=p.read_text().replace("names={'auto'", "names={'chiaki':'CHiAKi · 1.8','auto'").replace("for v in ['hf1'", "for v in ['chiaki','hf1'").replace('RC 01','RC 02').replace('<p>Ίδια παρτιτούρα','<p>Vocal: CHiAKi (DiffSinger) 1.8 · Suzukaze Chiaki · <a href="CHiAKi-terms.txt">Όροι χρήσης</a><br>Τα ελληνικά της CHiAKi είναι πειραματικά. Αξιολόγησε πρώτα τη φράση 01 και το ζεϊμπέκικο.</p><p>Ίδια παρτιτούρα').replace("Path('GENESIS-Guide.md')","Path('GENESIS-RC2-Guide.md')").replace('GAIA-GENESIS-Listening.zip','GAIA-GENESIS-RC2-Listening.zip')
s=s.replace("groups=[]","(base/'CHiAKi-terms.txt').write_bytes(Path('app/src/genesis/voices/chiaki-1.8/terms.txt').read_bytes())\ngroups=[]")
p.write_text(s)
p=Path('dev/results.py');s=p.read_text();p.write_text(s[:s.index('rows=')]+s[s.index('out=[]'):])
