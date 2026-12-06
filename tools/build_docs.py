"""Generate standalone browser documentation from Markdown using Pandoc."""
from pathlib import Path
import json
import subprocess

root = Path(__file__).resolve().parents[1]
docs = root / "docs"
template = (root / "tools/research-el.md").read_text()
data = json.loads((docs/"MEASUREMENTS.json").read_text())
fmt = lambda n: f"{n:,}".replace(",",".")
names = {"ambient":"Ambient","symphony":"Συμφωνική","space":"Ηλεκτρονική","traditional":"Παραδοσιακά","bouzouki":"Μπουζούκι"}
table = ["| Κανάλι | Δείγματα | Υπογραφές μοντέλου | Λίστες ακμών | Ορατές συνταγές | Αλλαγή seed / πηγής (από 32) |",
         "|---|---:|---:|---:|---:|---:|"]
for row,pair in zip(data["stats"],data["matched"],strict=True):
    table.append("| "+" | ".join([names[row["channel"]],*[fmt(row[k]) for k in ("count","signatures","motifEdgeLists","visibleRecipes")],f"{pair['changedBySeed']} / {pair['changedBySource']}"])+" |")
total_visible = sum(d["visibleRecipes"] for d in data["stats"])
table.append(f"\nΣύνολο **{fmt(data['uniqueSignatures'])} υπογραφές μοντέλου** και **{fmt(total_visible)} συνταγές ορατής γεωμετρίας**. Στο συγκεκριμένο δείγμα οι επαναλήψεις ορατών συνταγών ήταν {fmt(data['total']-total_visible)}. Η δοκιμή ποικιλίας εκτελέστηκε σε {data['diversityMs']/1000:.2f} s στο περιβάλλον δοκιμής.\n")
table2=["| Επίπεδο | Μέσος αριθμός πράξεων ανά τμήμα¹ | Τμήματα | Επιτυχίες | Μέγιστο JSON (bytes) | p95 λύση και έλεγχος (ms) |",
        "|---|---:|---:|---:|---:|---:|"]
for row in data["structured"]:
    if row["mode"]!="infinity":continue
    level=row["level"] if len(row["level"])<20 else "10^255"
    table2.append(f"| {level} | {row['operationsPerSegment']} | {row['maxPages']} | {row['solved']}/{row['attempts']} | {fmt(row['maxChallengeBytes'])} | {row['solverAndGradeP95ms']} |")
table2.append("\n¹ Σε μικρά επίπεδα ο agent προχωρά στο επόμενο μετά από επιτυχία. Η μέτρηση περιλαμβάνει αυτή την πρόοδο. Ο χρόνος αφορά λύση και βαθμολόγηση στη διεργασία, χωρίς μεταφορά ή δημιουργία πρόκλησης.\n")
qa = []
for engine in ["chromium","firefox","webkit"]:
    results=json.loads((docs/f"BROWSER-QA-{engine}.json").read_text())
    passed=sum(r["status"]=="pass" for r in results)
    qa.append(f"{engine.capitalize()} {passed}/{len(results)}")
runs = ", ".join(qa)
count = sum(item["solved"] for item in data["structured"])
attempts = sum(item["attempts"] for item in data["structured"])
summary = f"Οι 24 αυτοματοποιημένες δοκιμές Node πέρασαν, με εικονικό μουσικό ρολόι 24 ωρών ανά κανάλι. Η δοκιμή browser σε Linux έδωσε {runs} (desktop/viewport αφής). Η δοκιμή ρυθμού επιβεβαίωσε σήμα και είσοδο σε πραγματικό AudioContext. Δεν μετρήθηκε end-to-end αντιληπτή καθυστέρηση με εξωτερικό μικρόφωνο. Στους headless γύρους ο agent ολοκλήρωσε {count}/{attempts} υποβολές. Το loopback REST επαληθεύτηκε σε JavaScript και Python, με απόρριψη άκυρου token, μεγάλου σώματος, διπλοϋποβολής και υπέρβασης ρυθμού, checkpoint replay και ακύρωση συνεδρίας."
if (docs/"SOAK.json").exists():
    soak = json.loads((docs/"SOAK.json").read_text())
    heap = [row["heap"] for row in soak["samples"] if row["heap"]]
    amount = f" Η καταγεγραμμένη JS heap κυμάνθηκε {min(heap)/1048576:.1f}–{max(heap)/1048576:.1f} MiB." if heap else ""
    if soak["status"]=="pass":
        summary+=f" Σε πραγματική σύντομη δοκιμή {soak['seconds']:.1f} s το AudioContext προχώρησε σε όλα τα δείγματα και η εφαρμογή εναλλάχθηκε στα πέντε κανάλια.{amount} Ο έλεγχος αφορά ρολόι και κατάσταση, χωρίς εξωτερική καταγραφή του ήχου."
if (docs/"LIVE-PROBE.json").exists():
    probe=json.loads((docs/"LIVE-PROBE.json").read_text())
    summary+=f" Η απόπειρα πρόσφατης λήψης στον browser κατέληξε σε ένδειξη «{probe['source']}» με {probe['ok']} επιτυχείς εξωτερικές αποκρίσεις σε {probe['requests']} αιτήματα."
report = template.replace("{{DIVERSITY_TABLE}}","\n".join(table)).replace("{{INFINITY_TABLE}}","\n".join(table2)).replace("{{QA_SUMMARY}}",summary)
(docs/"RESEARCH-EL.md").write_text(report)
def page(source, target, lang):
    args=["pandoc",str(source),"-f","gfm+raw_html","-t","html5"]
    body=subprocess.check_output(args,text=True)
    title=source.read_text().splitlines()[0].removeprefix("# ")
    css="docs.css" if target.parent==docs else "docs/docs.css"
    target.write_text(f'<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>{title}</title><link rel="stylesheet" href="{css}"></head><body>{body}</body></html>\n')

for source in docs.glob("*.md"):
    if source.name!="ASSETS.md":
        page(source,source.with_suffix(".html"),"en" if "EN" in source.stem else "el")
for filename,lang in [("README.el.md","el"),("README.md","en")]:
    page(root/filename,root/filename.replace(".md",".html"),lang)
gallery=['# Πέντε μουσικά κανάλια · Five music channels',
'[Άνοιξε τα πρωτότυπα](../?recordings=archive) · [Open in English](../en/?recordings=archive) · [Μελέτη](RESEARCH-EL.html)',
'Στιγμιότυπα του λειτουργικού πρωτοτύπου με πραγματικές αρχειακές καταγραφές miniSEED. Screenshots from the running prototype with historical miniSEED observations.']
directions={"ambient":"Αιθέρας / Aether", "symphony":"Λύρα / Lyre","space":"Κοσμικό πλέγμα / Cosmic lattice","traditional":"Μαίανδρος / Meander","bouzouki":"Χορδές / Strings"}
for channel,title in directions.items():
    gallery.extend(["### "+title,'<div class="gallery">'])
    for size, name in [("desktop","Desktop"),("mobile","Mobile"),("fullscreen","Fullscreen")]:
        filename=f"screenshots/{size}-{channel}.png"
        gallery.append(f'<figure><a href="{filename}"><img src="{filename}" alt="{title} — {name}" loading="lazy"></a><figcaption>{name}</figcaption></figure>')
    gallery.append("</div>\n")
(docs/"GALLERY.md").write_text("\n\n".join(gallery))
page(docs/"GALLERY.md",docs/"GALLERY.html","el")
