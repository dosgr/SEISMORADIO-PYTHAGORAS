from pathlib import Path
import tarfile,hashlib
t=tarfile.open('out/GAIA-GENESIS-v5.0.1-cPanel.tar.gz')
t.extractall('check',filter='data')
for m in t:
 if m.isfile():assert Path('check',m.name).read_bytes()==Path('app',m.name).read_bytes()
print(len(t.getmembers()))
