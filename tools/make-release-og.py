"""Build social cards from the project's original artwork and the official titles."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

root=Path(__file__).resolve().parents[1]
fontdir=Path('/usr/share/fonts/truetype/dejavu')
def font(name,size): return ImageFont.truetype(str(fontdir/name),size)
for lang,brand,title,ded,detail,caption in [
    ('el','Σεισμοράδιο Πυθαγόρας ∞','Η γεωμετρία της μουσικής','Αφιέρωση','Στα παιδιά και στους εθελοντές','Για ανθρώπους και AI Agents'),
    ('en','Seismoradio Pythagoras ∞','The Geometry of Music','Dedication','To children and volunteers','For Humans & AI Agents')]:
    for is_ded in [False,True]:
        canvas=Image.new('RGB',(1200,630),'#0d162a')
        draw=ImageDraw.Draw(canvas)
        for x in range(0,1200,30): draw.line((x,0,x,630),fill='#172b42')
        for y in range(0,630,30): draw.line((0,y,1200,y),fill='#172b42')
        for y,text,size,ink in [
            (47,brand,46,'#7bedda'),(181,ded if is_ded else title,32,'#f8f2e7'),
            (250,detail if is_ded else caption,21,'#c7dce5'),
            (516,'pythagoras.dos.gr   ·   Lyk.Gr',18,'#c7dce5')
        ]: draw.text((64,y),text,font=font('DejaVuSans-Bold.ttf',size),fill=ink)
        if is_ded:
            draw.ellipse((774,168,1040,434),outline='#a36578',width=2)
            draw.ellipse((744,138,1070,464),outline='#55435b',width=1)
            draw.text((907,300),'♥',font=font('DejaVuSans-Bold.ttf',150),anchor='mm',fill='#f19aaf')
        else:
            screenshot=root/'docs/screenshots'/('desktop-complete.png' if lang=='el' else 'mobile-copy.png')
            image=ImageOps.contain(Image.open(screenshot).convert('RGB'),(610,420))
            mask=Image.new('L',image.size,0)
            ImageDraw.Draw(mask).rounded_rectangle((0,0,image.width-1,image.height-1),14,fill=255)
            canvas.paste(image,(555+(610-image.width)//2,148+(420-image.height)//2),mask)
        canvas.save(root/'assets'/f'og-{"dedication-" if is_ded else ""}{lang}.png',optimize=True)
