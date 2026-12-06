"""Generate social artwork and a contact sheet from real prototype screenshots."""
from argparse import ArgumentParser
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

arg = ArgumentParser()
arg.add_argument("outdir",type=Path)
output = arg.parse_args().outdir.resolve()
root = Path(__file__).resolve().parents[1]
screens = root/"docs/screenshots"
assets = root/"assets"
bold = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
regular = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
font = lambda size,weight=bold: ImageFont.truetype(weight,size)
def text(draw, at, copy, size, colour, weight=bold):
    draw.text(at,copy,font=font(size,weight),fill=colour)
def view(size,channel,sample):
    return ImageOps.fit(Image.open(screens/f"{sample}-{channel}.png").convert("RGB"),size,Image.Resampling.LANCZOS)
def rounded(canvas,image,xy,radius=14):
    clip=Image.new("L",image.size)
    ImageDraw.Draw(clip).rounded_rectangle((0,0,image.width-1,image.height-1),radius,fill=255)
    canvas.paste(image,xy,clip)
for lang,sub,caption in [
  ("el","Η γεωμετρία της μουσικής","Παίξε με τη μουσική της Γης"),
  ("en","The Geometry of Music","Play with Earth’s music")]:
    card=Image.new("RGB",(1200,630),"#0d162a")
    d=ImageDraw.Draw(card)
    for x in range(0,1200,30):d.line((x,0,x,630),fill="#182840")
    for y in range(0,630,30):d.line((0,y,1200,y),fill="#182840")
    artwork=view((600,390),"traditional","fullscreen")
    rounded(card,artwork,(540,178),18)
    text(d,(70,55),"SEISMORADIO PYTHAGORAS ∞",48,"#7bedda")
    text(d,(72,176),sub,36,"#f8f2e7")
    text(d,(73,237),caption,25,"#b6cadd",regular)
    text(d,(73,318),"miniSEED → ♪ → ∞",27,"#f6c889")
    text(d,(73,492),"dOs.Gr   /   Lyk.Gr",21,"#a3bbcb",regular)
    card.save(assets/f"og-{lang}.png",optimize=True)

output.mkdir(parents=True,exist_ok=True)
contact=Image.new("RGB",(1440,1540),"#0d162a")
d=ImageDraw.Draw(contact)
text(d,(46,30),"SEISMORADIO PYTHAGORAS ∞",49,"#7bedda")
text(d,(49,96),"Πέντε μουσικά κανάλια · Πέντε γεωμετρικές οικογένειες",22,"#d4e5ef",regular)
for j,label in enumerate(["Desktop","Mobile","Fullscreen"]):
    text(d,(52+j*455,143),label,20,"#c0d0e0")
names=[("ambient","Αιθέρας / Aether"),("symphony","Λύρα / Lyre"),("space","Κοσμικό πλέγμα / Cosmic lattice"),
  ("traditional","Μαίανδρος / Meander"),("bouzouki","Χορδές / Strings")]
for i,(channel,name) in enumerate(names):
    y=187+i*252
    text(d,(47,y),name,19,"#e8eaef")
    for j,sample in enumerate(["desktop","mobile","fullscreen"]):
        img=Image.open(screens/f"{sample}-{channel}.png").convert("RGB")
        image=ImageOps.contain(img,(425,211),Image.Resampling.LANCZOS)
        rounded(contact,image,(48+j*455+(425-image.width)//2,y+31),9)
text(d,(46,1482),"Στιγμιότυπα λειτουργικού πρωτοτύπου με πραγματικές αρχειακές καταγραφές miniSEED",19,"#bdcedb",regular)
contact.save(output/"SEISMORADIO-PYTHAGORAS-Visuals.png",optimize=True)
