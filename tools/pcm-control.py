# Capture AudioContext's destination directly to isolate probe/worklet effects.
from pathlib import Path
src=Path('dev/tools/compare-pcm.py').read_text()
i=src.index('  await a.context.audioWorklet')
j=src.index('  const z=new Float32Array',i)
src=src[:i]+'  const buf=await a.context.startRendering()\n'+src[j:]
src=src.replace('return z1','return z').replace('  try: print',"""  if code not in ['atlas:traditional','atlas:chamber','atlas:world','atlas:laboratory']:continue
  try: print""")
exec(src)
