"""Shared output rules for navigation and standalone information pages."""
import re
from html import escape

anchors=re.compile(r'<a\b[^>]*>',re.I)
hrefs=re.compile(r'\bhref=(["\'])(.*?)\1',re.I)
navigation_attributes=re.compile(r'\s+(?:target|rel)=(["\']).*?\1',re.I)

def new_tabs(html):
    def rewrite(match):
        tag=match[0]
        href=hrefs.search(tag)
        if not href or href[2].startswith('#') or 'data-same-tab' in tag or re.search(r'\sdownload(?:[\s=>])',tag):
            return tag
        if href[2].startswith(('https://','http://','//')):
            return navigation_attributes.sub('',tag)[:-1]+' target="_blank" rel="noopener noreferrer">'
        return navigation_attributes.sub('',tag)
    return anchors.sub(rewrite,html)

def information_body(lang,brand,base,content,extra=''):
    skip='Μετάβαση στο περιεχόμενο' if lang=='el' else 'Skip to content'
    return f'''<body class="information">
<a class="skip" href="#content">{skip}</a><header class="top"><div class="top-inner">
<a class="brand" href="{base}{'en/' if lang=='en' else ''}"><img src="{base}assets/apple-touch-icon.png" width="36" height="36" alt=""><b>{escape(brand)}</b></a>{extra}
</div></header><main id="content" class="information-main">{content}</main></body>'''
