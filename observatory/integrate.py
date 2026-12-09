from pathlib import Path
import shutil,json,re
for app,official,version in [('radio','https://dos.gr/seismoradio/','3.0.0'),('pythagoras','https://pythagoras.dos.gr/','2.0.0')]:
 root=Path(app);dest=root/'src/project'
 shutil.copytree('observatory/leaflet',root/'vendor/leaflet',dirs_exist_ok=True)
 shutil.copytree('observatory/map-data',root/'assets/observatory',dirs_exist_ok=True)
 for f in Path('observatory/common').iterdir():shutil.copy2(f,dest/f.name)
 p=dest/'project-information.mjs';s=p.read_text()
 s=s.replace("import {mountRecentEvents} from './recent-events.mjs';","import {mountObservatory} from './observatory.mjs';")
 s=s.replace("function seaCatalogue(){mountRecentEvents(document.getElementById('greece-seismology'));}", """const observatory=document.getElementById('greece-seismology');
mountObservatory(observatory);
const discovery=new Map();
async function updateDiscovery(language) {
  try {
    if(!discovery.has(language)){
      const answer=await fetch(new URL('docs/observatory-content-'+language+'.json',root));
      if(!answer.ok)return;
      discovery.set(language,await answer.json());
    }
    const copy=discovery.get(language);
    if(document.documentElement.lang!==language)return;
    observatory.querySelector(':scope > summary').textContent=copy.title;
    observatory.querySelector('[data-observatory-copy]').innerHTML=copy.body;
    for(const [id,html] of Object.entries(copy.cards)){
      const card=document.getElementById(id);
      if(!card)continue;
      const template=document.createElement('template');template.innerHTML=html;
      template.content.firstElementChild.open=card.open;
      card.replaceWith(template.content);
    }
    const heading=document.getElementById('reading-title');
    if(heading&&!heading.hasAttribute('data-copy'))heading.textContent=language==='el'?'Ανακάλυψε την εφαρμογή':'Explore the application';
  }catch{}
}""")
 s=s.replace('  seaCatalogue();','  void updateDiscovery(lang);')
 s=s.replace('\nseaCatalogue();','')
 s=s.replace("['supporters-information','greece-seismology']", "['supporters-information','greece-seismology','channels']")
 p.write_text(s)
 for file in ['index.html','en/index.html']:
  p=root/file;s=p.read_text().replace('atlas-earth-offline','atlas-earth-observatory')
  p.write_text(s)
 for file in ['sw.js','src/project/offline-storage.mjs']:
  p=root/file;p.write_text(p.read_text().replace('atlas-earth-offline-20261209','atlas-earth-observatory-20261209'))
 if not (root/'robots.txt').exists():(root/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+official+'sitemap.xml\n')
 p=root/'sitemap.xml'
 if not p.exists():p.write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>'+official+'</loc></url>\n<url><loc>'+official+'en/</loc></url>\n</urlset>\n')
 p=root/'manifest.webmanifest';meta=json.loads(p.read_text())
 meta['description']='Classic Engine, Infinite Orchestra and the Greece and Worldwide earthquake observatory.'
 p.write_text(json.dumps(meta,ensure_ascii=False)+'\n')
 p=root/'README.md'
 with p.open('a') as f:f.write('\n## Earthquake observatory\n\nOpen **Earthquakes in Greece and Worldwide** before or during listening. The map uses a local vector basemap, EMSC in the Greek region and USGS worldwide. See [the observatory guide](docs/OBSERVATORY-EN.md) and [the Greek guide](docs/OBSERVATORY-EL.md).\n')
 p=root/'CHANGELOG.md'
 with p.open('a') as f:f.write('\n### atlas-earth-observatory-20261209\n\n- Added the bilingual Greece and Worldwide earthquake map, filters, source status and local cache.\n- Updated the discovery section with the actual music catalogue and Offline guidance.\n')
