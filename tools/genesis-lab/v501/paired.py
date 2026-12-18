from pathlib import Path
src=Path('bench.py').read_text().replace('[(1280,1),(390,2),(768,1)]','[(1280,1),(768,1)]').replace("site+'.jsonl'","site+'-paired.jsonl'")
exec(src)
