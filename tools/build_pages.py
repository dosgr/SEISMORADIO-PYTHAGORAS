#!/usr/bin/env python3
"""Make index.html and en/index.html with independent, crawler-readable metadata."""
from html import escape
from markup import information_body, new_tabs
import subprocess
import json
from pathlib import Path
import re
import argparse
from urllib.parse import urlsplit
from xml.sax.saxutils import escape as xml_escape

root=Path(__file__).resolve().parents[1]
words=json.loads((root/"src/words.json").read_text())
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument("--base-url", help="Absolute URL of the installation directory")
flags=parser.add_mutually_exclusive_group()
flags.add_argument("--indexable", action="store_true", help="Enable indexing")
flags.add_argument("--noindex", action="store_true", help="Disable indexing for a test deployment")
args=parser.parse_args()
config=json.loads((root/"deployment.json").read_text())
origin=(args.base_url or config["baseUrl"]).rstrip("/")+"/"
url_parts=urlsplit(origin)
if url_parts.scheme not in ("https","http") or not url_parts.hostname or url_parts.query or url_parts.fragment or any(x in origin for x in ('"',"<",">"," ")):
    parser.error("Use an absolute base URL without a query string or fragment")
indexed=not args.noindex and (args.indexable or bool(config["indexable"]))
robots="index,follow,max-image-preview:large" if indexed else "noindex,nofollow,noarchive"
(root/"src/deployment.mjs").write_text("export const deployment = "+json.dumps({"baseUrl":origin,"indexable":indexed,"repositoryPublished":bool(config.get("repositoryPublished",False)),"relayEnabled":bool(config.get("relayEnabled",False))})+";\n")
(root/"robots.txt").write_text("User-agent: *\n"+("Allow: /\nSitemap: "+origin+"sitemap.xml\n" if indexed else "Disallow: /\n"))
(root/"sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('<url><loc>'+xml_escape(origin+suffix)+'</loc></url>\n' for suffix in ("","en/","dedication/","en/dedication/","docs/GUIDE-EL.html","docs/GUIDE-EN.html","docs/AGENTS-EL.html","docs/AGENTS-EN.html","docs/FUTURE-EL.html","docs/FUTURE-EN.html"))+'</urlset>\n')
for i,lang in enumerate(("el","en")):
    english=i==1
    base="../" if english else "./"
    url=origin+("en/" if english else "")
    image=f"{origin}assets/og-{lang}.png"
    locale="en_GB" if english else "el_GR"
    alt="el_GR" if english else "en_GB"
    description=words['description'][i]
    title=words["title"][i]
    brand=words["brand"][i]
    head=f'''<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{escape(title)}</title>
<meta name="description" content="{escape(description,quote=True)}">
<meta name="author" content="dOs.Gr">
<meta name="robots" content="{robots}">
<meta name="theme-color" content="#070e1b">
<link rel="canonical" href="{url}">
<link rel="alternate" hreflang="el" href="{origin}">
<link rel="alternate" hreflang="en" href="{origin}en/">
<link rel="alternate" hreflang="x-default" href="{origin}">
<link rel="icon" href="{base}assets/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="192x192" href="{base}assets/app-icon-192.png">
<link rel="apple-touch-icon" href="{base}assets/apple-touch-icon.png">
<link rel="license" href="{base}LICENSE">
<link rel="stylesheet" href="{base}src/style.css">
<link rel="stylesheet" href="{base}src/pythagoras.css">
<link rel="stylesheet" href="{base}src/information.css">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{brand}">
<meta property="og:title" content="{escape(title,quote=True)}">
<meta property="og:description" content="{escape(description,quote=True)}">
<meta property="og:url" content="{url}">
<meta property="og:locale" content="{locale}">
<meta property="og:locale:alternate" content="{alt}">
<meta property="og:image" content="{image}">
<meta property="og:image:secure_url" content="{image}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{escape(words['imageAlt'][i],quote=True)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{escape(title,quote=True)}">
<meta name="twitter:description" content="{escape(description,quote=True)}">
<meta name="twitter:image" content="{image}">
<meta name="twitter:image:alt" content="{escape(words['imageAlt'][i],quote=True)}">'''
    graph={"@context":"https://schema.org","@graph":[
        {"@type":"WebSite","@id":origin+"#site","name":brand,"alternateName":words["brand"][1-i],"url":origin,"inLanguage":["el","en"]},
        {"@type":"WebApplication","@id":url+"#application","name":brand,"alternateName":words["brand"][1-i],"url":url,"inLanguage":lang,
         "description":description,"applicationCategory":"MultimediaApplication","operatingSystem":"Web",
         "softwareVersion":"1.0.1","isAccessibleForFree":True,"image":image,"isPartOf":{"@id":origin+"#site"},
         "provider":{"@type":"Organization","name":"dOs.Gr","url":"https://dos.gr/"}}]}
    head+=f'\n<script type="application/ld+json">{json.dumps(graph,ensure_ascii=False)}</script>'
    template=(root/"tools/page.html").read_text()
    template=template.replace("@DEDICATION@","en/dedication/" if english else "dedication/").replace("@HEAD@",head).replace("@BASE@",base).replace("@LANG@",lang).replace("@README@","README.html" if english else "README.el.html")
    pattern=re.compile(r'\{\{([A-Za-z0-9]+)\}\}')
    output=pattern.sub(lambda m:escape(words[m.group(1)][i],quote=True),template)
    if english:
        output=output.replace('/GUIDE-EL.html','/GUIDE-EN.html').replace('/AGENTS-EL.html','/AGENTS-EN.html').replace('/FUTURE-EL.html','/FUTURE-EN.html')
    (root/("en/index.html" if english else "index.html")).write_text(new_tabs(output))

    routes={"el":"dedication/","en":"en/dedication/"}
    target=origin+routes[lang]
    label=("Dedication" if english else "Αφιέρωση")
    ded_title=label+" — "+brand
    ded_description=("A dedication to children and volunteers in Greece and around the world." if english else
                     "Μια αφιέρωση στα παιδιά και στους εθελοντές στην Ελλάδα και σε ολόκληρο τον κόσμο.")
    ded_image=f"{origin}assets/og-dedication-{lang}.png"
    style_base="../../" if english else "../"
    ded_head=head.split('<script type="application/ld+json">',1)[0].replace(escape(title),escape(ded_title)).replace(
        escape(description,quote=True),escape(ded_description,quote=True)).replace(image,ded_image).replace(
        escape(words['imageAlt'][i],quote=True),escape(ded_title,quote=True)).replace(f'href="{base}',f'href="{style_base}').replace(
        f'rel="canonical" href="{url}"',f'rel="canonical" href="{target}"').replace(
        f'property="og:url" content="{url}"',f'property="og:url" content="{target}"')
    for code,suffix in [('el',""),('en',"en/"),('x-default',"")]:
        ded_head=ded_head.replace(f'hreflang="{code}" href="{origin+suffix}"',f'hreflang="{code}" href="{origin+routes["en" if code=="en" else "el"]}"')
    ded_head+=f'\n<link rel="stylesheet" href="{style_base}src/information.css">'
    ded_schema={"@context":"https://schema.org","@type":"WebPage","url":target,"name":ded_title,
                "description":ded_description,"inLanguage":lang,"image":ded_image,"isPartOf":{"@id":origin+"#site"}}
    ded_head+=f'<script type="application/ld+json">{json.dumps(ded_schema,ensure_ascii=False)}</script>'
    source=root/'docs'/f'DEDICATION-{lang.upper()}.md'
    content=subprocess.check_output(['pandoc',str(source),'-f','gfm','-t','html5','--section-divs'],text=True)
    links=''.join(f'<a href="{style_base+route}" hreflang="{code}" lang="{code}"'+(' aria-current="page"' if lang==code else '')+
              f'>{code.upper()}</a>' for code,route in routes.items())
    nav=f'<nav class="language" aria-label="{escape(words["language"][i])}">{links}</nav>'
    ded_body=information_body(lang,brand,style_base,'<article class="dedication">'+content+'</article>',nav)
    directory=root/routes[lang]
    directory.mkdir(parents=True,exist_ok=True)
    (directory/'index.html').write_text(f'<!doctype html>\n<html lang="{lang}"><head>{ded_head}</head>{new_tabs(ded_body)}</html>\n')
