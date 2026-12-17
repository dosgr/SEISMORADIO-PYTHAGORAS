from pathlib import Path
src=Path('dev/render.py').read_text()
src=src.replace(" if mode=='long':jobs=", """ if mode=='winter':
  jobs=[(x,'f1','') for x in ids[-5:]]+[('gaia-christmas-songs','m2',''),('gaia-christmas-songs','duet','')]
  mode='long'
 elif mode=='long':jobs=""").replace("rows=rows,seed=437","rows=rows,language='en' if v=='m2' else 'el',seed=437")
exec(src)
