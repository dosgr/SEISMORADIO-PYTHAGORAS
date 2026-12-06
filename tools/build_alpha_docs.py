"""Generate bilingual information pages with the application's theme."""
from pathlib import Path
import subprocess
from html import escape
import json
import re
from markup import information_body, new_tabs

root=Path(__file__).resolve().parents[1]
docs=root/'docs'
words=json.loads((root/'src/words.json').read_text())
def render(path,lang,base):
    raw=path.read_text()
    title=escape(raw.splitlines()[0].removeprefix('# '))
    html=subprocess.check_output(['pandoc',str(path),'-f','gfm+raw_html','-t','html5','--section-divs'],text=True)
    if path.name.startswith('GUIDE-'):
        headings=re.findall(r'<section id="([^"]+)" class="level2">\s*<h2>(.*?)</h2>',html,re.S)
        label='Περιεχόμενα' if lang=='el' else 'Contents'
        toc='<nav class="doc-toc" aria-label="'+label+'"><strong>'+label+'</strong><ul>'+''.join(
            f'<li><a href="#{escape(key)}">{name}</a></li>' for key,name in headings)+'</ul></nav>'
        html=html.replace('</h1>','</h1>'+toc,1)+f'<script type="module" src="{base}src/guide-tutorial.mjs"></script>'
    brand=words['brand'][lang=='en']
    body=information_body(lang,brand,base,html)
    path.with_suffix('.html').write_text(new_tabs(f'<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="{base}src/style.css"><link rel="stylesheet" href="{base}src/information.css"><title>{title}</title></head>{body}</html>\n'))
for language in ['EL','EN']:
    for name in ['GUIDE','AGENTS','RANKING','ADMIN']:
        path=docs/f'{name}-{language}.md'
        if path.exists(): render(path,language.lower(),'../')
for name in ['V1-QA','DEDICATION-VERIFICATION','RESEARCH-EL','GALLERY']:
    path=docs/f'{name}.md'
    if path.exists(): render(path,'el','../')
for filename,lang in [('README.el.md','el'),('README.md','en'),('INSTALL-cPanel.el.md','el'),('INSTALL-cPanel.en.md','en'),('RELEASE-NOTES.md','en')]:
    path=root/filename
    if path.exists(): render(path,lang,'./')
