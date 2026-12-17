from pathlib import Path
import json,hashlib
a=Path('app/src/genesis/voices/chiaki-1.8')
m={p.name:{'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for p in sorted(a.iterdir()) if p.name!='manifest.json'}
(a/'manifest.json').write_text(json.dumps(m,indent=2))
