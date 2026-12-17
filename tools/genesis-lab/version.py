from pathlib import Path
import json
a=Path('app')
for n in ['index.html','en/index.html','manifest.webmanifest','src/words.json','src/app.js','package.json','build.json','sw.js','src/project/offline-storage.mjs']:
 p=a/n;s=p.read_text().replace('genesis-500-rc2','genesis-500-final').replace('5.0.0-rc.2','5.0.0')
 p.write_text(s)
