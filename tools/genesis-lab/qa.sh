set -eu
node dev/stat.mjs >qa/seismic.log
python dev/text.py >qa/lyrics.log
BLOCK_SW=1 python dev/switch.py >qa/switch.log
