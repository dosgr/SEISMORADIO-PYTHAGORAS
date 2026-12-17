from pathlib import Path
import hashlib,zipfile
folder=Path('media')
(folder/'README.txt').write_text('''GAIA CHRISTMAS ∞ · The Earth Lights Up Christmas
Πραγματικές καταγραφές Chromium σε Linux με τοπικά σεισμικά αρχεία. Traditional και Songs στη Ζωντανή Γεωμετρία, Symphony στον Αυτόματο Πιλότο. Στα βίντεο καταγράφεται ο καμβάς μαζί με την έξοδο Web Audio της ίδιας συνεδρίας. Η μετατροπή από WebM σε MP4 έγινε με FFmpeg. Το Songs περιλαμβάνει την αρχή της παρτιτούρας. Τα τρίλεπτα τραγούδια βρίσκονται στο Listening ZIP.
Τα στιγμιότυπα 390 px δείχνουν προσομοίωση πλάτους σε WebKit και Chromium με μειωμένη κίνηση, όχι πραγματικές συσκευές.
Creator · Lykourgos Kekempanos (Λυκ) · dOs.Gr · (ↄ) 2026–2027
''')
files=sorted(p for p in folder.iterdir() if p.name!='SHA256SUMS')
(folder/'SHA256SUMS').write_text(''.join(hashlib.sha256(p.read_bytes()).hexdigest()+'  '+p.name+'\n' for p in files))
with zipfile.ZipFile('GAIA-Christmas-Media.zip','w',zipfile.ZIP_DEFLATED) as z:
 for p in files+[folder/'SHA256SUMS']:z.write(p,p.name)
with zipfile.ZipFile('GAIA-Christmas-Media.zip') as z:assert z.testzip()==None
