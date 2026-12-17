GAIA GENESIS 5.0.0 • Development & QA
Use the sibling app folder as the source tree. No setup script is required to generate music in an installed site. The PHP endpoints require the prerequisites in app/INSTALL-cPanel.el.md. For serving the website, use the separate cPanel archive. Do not serve the source or test folders publicly.
Scripts update.py, winter.py, finish.py, refine.py, display.py, version.py, tune.py, proof.py and related development utilities record incremental changes to older builds. Do not reapply those migrations to the finished source. Older QA generators may describe earlier versions.
Use an isolated local Linux test account with Node, Python 3.11+, Playwright, psutil, soundfile, numpy and FFmpeg with MP3/AAC and H.264. Set CHROME to the Chrome headless shell executable. The headless shell launch arguments disable sandboxing for an isolated local test only. Avoid loading untrusted sites. All commands below assume the extracted source root. Preserve the archive by running tests in a scratch copy.
(cd app && npm test)
node dev/check.mjs
node dev/matrix.mjs
node dev/coverage.mjs
node dev/stat.mjs
python dev/text.py
BLOCK_SW=1 python dev/actions.py
BLOCK_SW=1 python dev/testTree.py
BLOCK_SW=1 python dev/liveMatrix.py harmonia atlas classic
BLOCK_SW=1 python dev/verifyLive.py
BLOCK_SW=1 python dev/finalsoak.py
python dev/offline.py
For comparing the rendering paths run bash dev/matrix.sh paired and bash dev/matrix.sh atlas with logs redirected as in the measurement scripts. The Classic addition is run separately for each PROGRAM via python dev/classic.py paired 0 1, writing qa/classic-$PROGRAM.log. Merge them with python dev/correct.py. The overrides in dev/render.py are a measurement harness only and do not enter the site.
For the listening ZIP use the RC2 Listening files as the initial listening/ folder. Run python dev/holiday.py winter and python dev/finalclips.py chiaki auto hf1 hm2 f1 f2 m1 m2 duet choir af_heart bf_emma am_michael bm_george. Then python dev/workbench.py. Preserve all third party notices and credits.
For a release with a new version, update the version identifiers and service worker ID, then python dev/finalize.py to refresh asset hashes. For a side-by-side file audit, place the extracted RC2 app at ../final/app, then python dev/build.py site and python dev/build.py source.
