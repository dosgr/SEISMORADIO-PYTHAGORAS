from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile,ZIP_DEFLATED
from io import BytesIO
import json
out=Path('observatory/delivery')
out.mkdir(parents=True,exist_ok=True)
build='atlas-earth-observatory-20261209'
for app,name,version in [('radio','SEISMORADIO','3.0.0'),('pythagoras','SEISMORADIO-PYTHAGORAS','2.0.0')]:
    source=Path(app)
    path=out/f'{name}-v{version}-Install.zip'
    with ZipFile(path,'w',ZIP_DEFLATED,compresslevel=5) as z:
        records=[]
        for file in sorted(source.rglob('*')):
            p=file.relative_to(source)
            if not file.is_file() or file.is_symlink() or set(p.parts)&{'.git','tests','tools','future','__pycache__','node_modules','.env'}:continue
            if (p.suffix in {'.zip','.pyc','.sqlite','.log','.key','.pem'} or
                p.as_posix() in {'api/latest.json','BETA-INSTALLATION.md','offline-manifest.json','build.json'}):continue
            if p.parts[:2]==('rank','private-store') and p.name not in {'.htaccess','probe.txt'}:continue
            z.write(file,p)
            if p.parts[0] in ('rank','api') or p.suffix in ('.php','.py','.ico') or p.name.startswith('.') or p.as_posix()=='sw.js':continue
            data=file.read_bytes()
            records.append(dict(path=p.as_posix(),bytes=len(data),sha256=sha256(data).hexdigest()))
        corresponding=BytesIO()
        with ZipFile(corresponding,'w',ZIP_DEFLATED,compresslevel=5) as code:
            for file in sorted(source.rglob('*')):
                p=file.relative_to(source)
                if not file.is_file() or file.is_symlink() or set(p.parts)&{'.git','assets','private-store','node_modules','__pycache__'}:continue
                if p.suffix not in {'.mjs','.js','.css','.html','.json','.md','.php','.xml','.txt','.py','.cjs','.webmanifest'} and p.name not in {'LICENSE','.htaccess'}:continue
                if p.as_posix()=='api/latest.json':continue
                code.write(file,p)
            code.writestr('CONTENTS.txt','The outer installation ZIP contains the shipped sample and miniSEED assets.\n')
        z.writestr('docs/'+name+'-source.zip',corresponding.getvalue())
        z.write('research/configure-seo.py','tools/configure-seo.py')
        z.write(source/'docs'/'ATLAS-EL.md','INSTALL-EL.md')
        z.write(source/'docs'/'ATLAS-EN.md','INSTALL-EN.md')
        payload=json.dumps(dict(build=build,version=version,files=records,bytes=sum(r['bytes'] for r in records)),separators=(',',':'))
        z.writestr('offline-manifest.json',payload)
        z.writestr('build.json',json.dumps(dict(build=build,version=version)))
    with ZipFile(path) as z:
        assert z.testzip() is None
        required=['index.html','en/index.html','src/app.js','sw.js','data/library/index.json','offline-manifest.json']
        assert set(required).issubset(z.namelist())
        for entry in records:
            assert sha256(z.read(entry['path'])).hexdigest()==entry['sha256']
    manifest=json.loads(payload)
    print(json.dumps(dict(app=app,zipBytes=path.stat().st_size,cacheBytes=manifest['bytes'],files=len(records))))
