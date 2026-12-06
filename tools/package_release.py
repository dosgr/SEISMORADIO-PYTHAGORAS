"""Build the four v1.0.0 deliverable ZIPs and a verified SHA-256 manifest."""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root=Path(__file__).resolve().parents[1]
parser=ArgumentParser(description=__doc__)
parser.add_argument("outdir",type=Path)
parser.add_argument("--qa",type=Path,required=True)
args=parser.parse_args()
out=args.outdir.resolve()
qa=args.qa.resolve()
out.mkdir(parents=True,exist_ok=True)
prefix="SEISMORADIO-PYTHAGORAS-v1.0.0"
source=out/(prefix+"-Source.zip")
install=out/(prefix+"-cPanel-Install.zip")
sdk=out/(prefix+"-Agent-SDK.zip")
report=out/(prefix+"-QA-and-Screenshots.zip")
runtime_dirs={"api","assets","data","docs","en","src","vendor","rank","dedication"}
runtime_files={".htaccess","CHANGELOG.md","INSTALL-cPanel.el.md","INSTALL-cPanel.el.html","LICENSE","NOTICE.md",
               "README.md","SECURITY.md","README.el.md","README.html","README.el.html","deployment.json","index.html","leaderboard.html","health.html","INSTALL-cPanel.en.html","INSTALL-cPanel.en.md",
               "ai-agents.json","robots.txt","sitemap.xml","RELEASE-NOTES.md","RELEASE-NOTES.html"}
deny={".git","node_modules","__pycache__","qa-results","var"}
def ok(relative):
    if relative.parts[:2]==("rank","private-store") and relative.as_posix() not in {
        "rank/private-store/.htaccess", "rank/private-store/probe.txt"
    }:
        return False
    return not any(part in deny for part in relative.parts) and relative.suffix not in {".zip",".pyc",".sqlite"} and str(relative)!="api/latest.json"
files=sorted(p.relative_to(root) for p in root.rglob("*") if p.is_file() and ok(p.relative_to(root)))
def add(archive,name,data):
    zi=ZipInfo(str(name).replace("\\","/"),(2026,12,6,0,0,0))
    zi.compress_type=ZIP_DEFLATED
    zi.external_attr=0o100644<<16
    archive.writestr(zi,data,compresslevel=7)
def copy(archive,name):
    add(archive,name,(root/name).read_bytes())
with ZipFile(source,"w") as archive:
    for name in files:copy(archive,name)
with ZipFile(install,"w") as archive:
    for name in files:
        if name.parts[0] in runtime_dirs or str(name) in runtime_files:copy(archive,name)
    add(archive,"docs/SEISMORADIO-PYTHAGORAS-source.zip",source.read_bytes())
with ZipFile(sdk,"w") as archive:
    names=["agent/sdk.mjs","agent/sdk.py","agent/ranked-demo.mjs","agent/ranked_demo.py","agent/openapi.json","agent/schemas.json",
           "src/voyage/challenges.mjs","src/voyage/model.mjs","docs/AGENTS-EL.md","docs/AGENTS-EN.md",
           "docs/RANKING-EL.md","docs/RANKING-EN.md","docs/examples/example-leaderboard.json",
           "docs/examples/example-leaderboard.csv","ai-agents.json","LICENSE","NOTICE.md"]
    for name in names:copy(archive,name)
    add(archive,"README.md",b"# Pythagoras v1.0.0 Agent SDK\nRead docs/AGENTS-EN.md or docs/AGENTS-EL.md.\n")
with ZipFile(report,"w") as archive:
    for name in ["docs/V1-QA.md","docs/DEDICATION-VERIFICATION.md","docs/v1.0.1-follow-up.md","docs/ALPHA1-VARIETY.json","docs/MEASUREMENTS.json","docs/GUIDE-EL.md","docs/GUIDE-EN.md",
                 "tests/alpha1.test.mjs","tests/files-qa.php","tests/browser-alpha1.mjs","tests/leaderboard-http.mjs","tools/alpha1-variety.mjs"]:
        copy(archive,name)
    for artifact in sorted(qa.iterdir()):
        if artifact.is_file() and artifact.suffix in {".json",".csv",".txt",".png"} and not artifact.name.startswith("fail-"):
            add(archive,"qa/"+artifact.name,artifact.read_bytes())
expected={source:["rank/next.php","index.html"],install:["index.html","en/index.html","dedication/index.html","en/dedication/index.html","leaderboard.html","health.html","rank/capabilities.php","docs/GUIDE-EL.html"],
          sdk:["agent/openapi.json","agent/ranked_demo.py","agent/ranked-demo.mjs"],report:["qa/desktop-top10.png","qa/mobile-infinity.png","qa/dedication-el.png","qa/dedication-en.png"]}
for file,names in expected.items():
    with ZipFile(file) as archive:
        assert archive.testzip() is None
        assert set(names).issubset(archive.namelist()),file
    print(file.name,file.stat().st_size)
(out/(prefix+"-SHA256.txt")).write_text("".join(f"{sha256(file.read_bytes()).hexdigest()}  {file.name}\n" for file in expected))
