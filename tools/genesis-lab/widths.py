from chrome import *
with chrome() as p:
 p.goto(p.url.split('/widgets')[0]+'/?recordings=archive',wait_until='domcontentloaded')
 for w in [360,390,701,768,1024,1440]:
  p.set_viewport_size(dict(width=w,height=810))
  print(w,p.evaluate("""()=>[...document.querySelector('.transport').children].map(e=>[e.id||e.className,e.offsetWidth,e.offsetHeight,e.offsetTop])"""))
