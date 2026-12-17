from pathlib import Path
import json
for program in 'original focus wind sleep meditation'.split():
 f=Path('qa/sound/paired-'+program+'.log')
 replacement=Path('qa/classic-'+program+'.log').read_text().splitlines()
 assert len([l for l in replacement if l.startswith('["Classic"')])==5
 data=[l for l in f.read_text().splitlines() if l.startswith('["Harmonia"')]
 assert len(data)==127
 f.write_text('\n'.join(data+replacement)+'\n')
