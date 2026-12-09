from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from hashlib import file_digest, sha256
import json

root = Path.cwd()
staging = root / 'observatory'
previous = root / 'release-final'
output = staging / 'delivery'
names = {'radio': 'SEISMORADIO-v3.0.0', 'pythagoras': 'SEISMORADIO-PYTHAGORAS-v2.0.0'}
engine_label = 'SEISMORADIO-Music-Engine-v3.0.0'
proof = ['browser-v4.json', 'browser-v4.log', 'offline.json', 'offline.log',
         'apache83.json', 'apache83.log', 'module-tests.log', 'provider-probes.json',
         'package-metrics.jsonl', 'package-integrity.json', 'inventory.json']
history = ['archive-metrics.json', 'classic-check.json', 'library-check.json', 'firefox.json',
           'webkit.json', 'restart-both.json', 'FINAL-REPORT.md', 'OFFLINE-EL.md', 'OFFLINE-EN.md']
scripts = ['build.py', 'content.py', 'tone-locales.json', 'integrate.py', 'fetch-assets.sh',
           'probe.py', 'map.test.mjs', 'browser.cjs', 'offline.cjs', 'package.py']
docs = ['OBSERVATORY-EL.md', 'OBSERVATORY-EN.md', 'UPGRADE-EL.md', 'UPGRADE-EN.md',
        'MAP-ATTRIBUTION.md', 'FINAL-REPORT.md', 'REQUIREMENTS-EL.md', 'RELEASE-NOTES-EL.md']
fixtures = ['EMSC.data', 'USGS-HIST.data', 'USGS.data']
private_dirs = {'.git', 'private-store', '__pycache__', 'node_modules', 'results'}
private_suffixes = {'.key', '.pem', '.log', '.sqlite', '.pyc'}

def entries(branch, prefix=''):
    for path in sorted(branch.rglob('*')):
        rel = path.relative_to(branch)
        if not path.is_file() or path.is_symlink() or private_dirs.intersection(rel.parts):
            continue
        if path.suffix in private_suffixes or any(part.startswith('.env') for part in rel.parts):
            continue
        if rel.as_posix() in {'api/latest.json', 'offline-manifest.json', 'build.json'}:
            continue
        yield path, prefix + rel.as_posix()
    protective = branch / 'rank/private-store/.htaccess'
    if protective.is_file():
        yield protective, prefix + 'rank/private-store/.htaccess'

def records(base, items, prefix=''):
    return [(base / item, prefix + item) for item in items]

def package(name, items):
    path = output / (name + '.zip')
    with ZipFile(path, 'w', ZIP_DEFLATED, compresslevel=5) as archive:
        for original, member in items:
            archive.write(original, member)
    with ZipFile(path) as archive:
        assert archive.testzip() is None
        assert len(archive.namelist()) == len(set(archive.namelist()))
    return path

def checksum(prefix, suffixes, other=()):
    paths = [output / f'{prefix}-{suffix}.zip' for suffix in suffixes]
    paths.extend(output / item for item in other)
    lines = []
    for path in paths:
        with path.open('rb') as binary:
            lines.append(file_digest(binary, 'sha256').hexdigest() + '  ' + path.name)
    (output / (prefix + '-SHA256.txt')).write_text('\n'.join(lines) + '\n')

def verify_installs():
    integrity = {}
    for app, name in names.items():
        with ZipFile(output / (name + '-Install.zip')) as archive, ZipFile(previous / 'install' / (name + '-Install.zip')) as baseline:
            assert archive.testzip() is None
            manifest = json.loads(archive.read('offline-manifest.json'))
            assert manifest['build'] == 'atlas-earth-observatory-20261209'
            assert sum(field['bytes'] for field in manifest['files']) == manifest['bytes']
            for field in manifest['files']:
                data = archive.read(field['path'])
                assert len(data) == field['bytes']
                assert sha256(data).hexdigest() == field['sha256']
            selected = [member for member in archive.namelist()
                        if member.startswith(('src/orchestra/', 'data/library/')) or member in {
                            'src/phrase-score.mjs', 'src/music-forms.mjs', 'src/audio.js', 'src/master-worklet.js'
                        }]
            assert selected
            for member in selected:
                assert archive.read(member) == baseline.read(member), member
            actual = sum(len(archive.read(member)) for member in archive.namelist()
                         if member.startswith(('vendor/leaflet/', 'assets/observatory/')))
            canonical = 'https://dos.gr/seismoradio/' if app == 'radio' else 'https://pythagoras.dos.gr/'
            for member, url in [('index.html', canonical), ('en/index.html', canonical + 'en/')]:
                assert f'rel="canonical" href="{url}"'.encode() in archive.read(member)
            integrity[name] = dict(unchangedMusicAndHistoricalFiles=len(selected),
                                   offlineFiles=len(manifest['files']), offlineBytes=manifest['bytes'],
                                   canonicalChecked=True, mappingAssetsBytes=actual)
            for filename in ['offline-manifest.json', 'build.json']:
                assert archive.read(filename) == (staging / 'exact' / app / filename).read_bytes()
    (staging / 'proof/package-integrity.json').write_text(json.dumps(integrity, indent=2) + '\n')

verify_installs()
shared_source = records(staging, scripts, 'observatory/') + records(staging, docs, 'observatory/')
for name in ['common', 'leaflet', 'map-data']:
    shared_source += list(entries(staging / name, 'observatory/' + name + '/'))
source_inputs = records(staging / 'upstream', fixtures, 'observatory/upstream/')
quality = (records(staging / 'proof', proof) + records(staging, docs) +
           records(previous, history, 'previous-build/') + records(staging, scripts, 'observatory/') + source_inputs +
           [(root / 'polish/Atlas-Technical-Research.pdf', 'previous-build/Atlas-Technical-Research.pdf')])
for app, name in names.items():
    install_metadata = records(staging / 'exact' / app, ['offline-manifest.json', 'build.json'])
    release_helper = [(root / 'research/configure-seo.py', 'research/configure-seo.py')]
    package(name + '-Source', list(entries(root / app)) + install_metadata + shared_source + source_inputs + release_helper)
    screenshots = sorted((staging / 'proof/screens').glob(app + '-*.png'))
    package(name + '-QA', quality + records(previous, [app + '-tests.log'], 'previous-build/') +
            [(path, 'screenshots/' + path.name) for path in screenshots] +
            [(root / 'research/run-listening-apache.sh', 'reproduce/run-listening-apache.sh')])

classic = []
for app, version in [('radio', 'v2.0.2'), ('pythagoras', 'v1.0.1')]:
    for filename in ['src/phrase-score.mjs', 'src/music-forms.mjs', 'src/audio.js', 'src/master-worklet.js', 'LICENSE']:
        path = previous / 'official' / app / filename
        if path.is_file():
            classic.append((path, f'pristine-classic/{app}-{version}/{filename}'))
catalogue = records(staging, ['Music-Catalogue.json', 'Music-Catalogue-EL-EN.md'])
package(engine_label + '-Source', list(entries(root / 'engine')) + classic + catalogue + shared_source + source_inputs)
package(engine_label + '-QA', quality + records(previous, ['engine-tests.log'], 'previous-build/'))
samples = list(entries(root / 'polish/samples', 'samples/'))
package(names['radio'] + '-Music-Catalog', catalogue + samples + records(previous, ['archive-metrics.json']) +
        records(staging, ['FINAL-REPORT.md']))
checksum(engine_label, ['Source', 'QA'])
checksum(names['radio'], ['Install', 'Source', 'QA', 'Music-Catalog'], ['SEISMORADIO-v3.0.0-Research.pdf'])
checksum(names['pythagoras'], ['Install', 'Source', 'QA'])
