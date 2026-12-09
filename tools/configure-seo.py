"""Optional pre-upload configuration of the static public metadata in an extracted ZIP."""
from argparse import ArgumentParser
from pathlib import Path
from urllib.parse import urlsplit
import re

parser = ArgumentParser(description=__doc__)
parser.add_argument('installation', type=Path)
parser.add_argument('public_url')
parser.add_argument('--noindex', action='store_true')
args = parser.parse_args()
url = args.public_url.rstrip('/') + '/'
parts = urlsplit(url)
if (parts.scheme not in {'http', 'https'} or not parts.hostname or parts.username
        or parts.password or parts.query or parts.fragment
        or not re.fullmatch(r"https?://[a-zA-Z0-9.:-]+/[a-zA-Z0-9_/%.-]*", url)):
    parser.error('Use the absolute public URL of your installation, ending in a slash.')

entries = [args.installation / name for name in ('index.html', 'en/index.html')]
original = []
for entry in entries:
    content = entry.read_text()
    match = re.search(r'<link [^>]*hreflang="x-default"[^>]*href="([^"]+)"', content)
    if not match:
        match = re.search(r'<link [^>]*href="([^"]+)"[^>]*hreflang="x-default"', content)
    if not match:
        parser.error(f'Missing an EL canonical fallback in {entry}')
    original.append(match.group(1))
if original[0] != original[1]:
    parser.error('EL and EN must point to the same x-default address.')
previous = original[0]
if not previous.endswith('/'):
    parser.error('The current URL has no trailing slash.')
files = []
for entry in args.installation.rglob('*.html'):
    local = entry.relative_to(args.installation)
    if any(part.startswith('.') for part in local.parts):
        continue
    content = entry.read_text()
    def update_tag(match):
        tag = match.group()
        return tag.replace(previous, url)
    content = re.sub(r'<(?:link|meta)\b[^>]*>|<script type="application/ld\+json">[^<]*</script>',
                     update_tag, content)
    previous_setting = re.compile(r'<meta name="robots" content="noindex, nofollow" data-local-seo>\s*')
    content = previous_setting.sub('', content)
    if args.noindex:
        content = content.replace('</head>', '<meta name="robots" content="noindex, nofollow" data-local-seo>\n</head>', 1)
    files.append((entry, content))
for name in ('sitemap.xml','robots.txt'):
    entry = args.installation / name
    if entry.is_file():
        files.append((entry, entry.read_text().replace(previous,url)))
for path, content in files:
    if path.read_text()!=content:
        path.write_text(content)
print(f'Updated static metadata for {url}')
