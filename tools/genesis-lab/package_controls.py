# SPDX-License-Identifier: AGPL-3.0-only
from pathlib import Path
src=Path('dev/build.py').read_text()
src=src.replace('../final/app','../release/app').replace('==682','==686').replace('sha256_RC2','sha256_test10').replace('sha256_Final','sha256_Controls').replace('GAIA-GENESIS-v5.0.0-Final-','GAIA-GENESIS-v5.0.0-Controls-')
src=src[:src.index('docs=list')]+"docs=[Path('GENESIS-Controls-QA.md')]\n"+src[src.index("if sys.argv[1]=='site'"):]
exec(src)
