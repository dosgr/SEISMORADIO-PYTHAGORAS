from pathlib import Path as P
import json
a=P('app')
for name in ['build.json','sw.js','index.html','en/index.html','src/app.js','src/project/offline-storage.mjs','src/words.json','manifest.webmanifest','package.json']:
 p=a/name;t=p.read_text().replace('genesis-500-controls1','genesis-501-turbo1').replace('5.0.0','5.0.1').replace('gaia/theme.css">','gaia/theme.css?v=5.0.1">')
 if name.endswith('index.html') and 'rel="preload" as="fetch"' not in t:
  root='../' if name.startswith('en/') else './'
  t=t.replace('</head>',f'<link rel="preload" as="fetch" crossorigin href="{root}src/words.json?v=5.0.1"></head>')
 p.write_text(t)
m=json.loads((a/'offline-manifest.json').read_text())
m['files']=[x for x in m['files'] if not x['path'].endswith('.bin') or not x['path'].startswith('src/genesis/voices/')]
(a/'offline-manifest.json').write_text(json.dumps(m))
exec(P('dev/finalize.py').read_text())
