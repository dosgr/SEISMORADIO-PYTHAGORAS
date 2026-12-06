"""Create installation and source archives for 1.0.1."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
from io import BytesIO
from sys import argv

root=Path(__file__).resolve().parents[1]
out=Path(argv[1]).resolve()
out.mkdir(parents=True,exist_ok=True)
prefix='SEISMORADIO-PYTHAGORAS-v1.0.1'
runtime={'api','assets','data','docs','en','src','vendor','rank','dedication'}
exclude={'__pycache__','.git','node_modules','var','examples'}
stale={'AGENT-JS.txt','AGENT-PY.txt','AGENT-QA.json','v1.0.1-follow-up.md','ALPHA1-QA.html','ALPHA1-QA.md','BROWSER-QA-chromium.json','BROWSER-QA-firefox.json','BROWSER-QA-webkit.json','LIVE-PROBE.json','SOAK.json'}
files=[]
for p in root.rglob('*'):
    if not p.is_file(): continue
    r=p.relative_to(root)
    if exclude.intersection(r.parts) or p.suffix in {'.zip','.pyc','.sqlite'} or str(r)=='api/latest.json': continue
    if r.parts[:2]==('rank','private-store') and p.name not in {'.htaccess','probe.txt'}: continue
    if r.parts[0]=='docs' and p.name in stale: continue
    files.append(r)
files.sort()
def put(z,path,data):
    zi=ZipInfo(str(path),(2026,12,7,0,0,0))
    zi.external_attr=0o100644<<16
    zi.compress_type=ZIP_DEFLATED
    z.writestr(zi,data,compresslevel=5)

with ZipFile(out/(prefix+'-Source.zip'),'w') as archive, ZipFile(out/(prefix+'-cPanel-Install.zip'),'w') as installation:
    for r in files:
        put(archive,r,(root/r).read_bytes())
        if r.parts[0] in runtime or len(r.parts)==1 and r.name!='package.json':
            put(installation,r,(root/r).read_bytes())
    public=BytesIO()
    with ZipFile(public,'w') as project:
        for r in files:
            if r.parts[0] not in {'future','tests','tools'} and r.name!='package.json':
                put(project,r,(root/r).read_bytes())
    put(installation,'docs/SEISMORADIO-PYTHAGORAS-source.zip',public.getvalue())
for suffix in ['-Source.zip','-cPanel-Install.zip']:
    with ZipFile(out/(prefix+suffix)) as z:
        assert z.testzip() is None
        assert 'rank/.htaccess' in z.namelist()
        assert 'rank/openapi.json' not in z.namelist()
        assert 'ai-agents.json' not in z.namelist()
