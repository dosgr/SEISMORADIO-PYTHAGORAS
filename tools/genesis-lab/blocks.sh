set -eu
for i in 0 16 32 48; do
 lo=$((i+$2))
 [ "$lo" -lt 127 ] || break
 LO=$lo HI=$((lo+16)) BLOCK_SW=1 python dev/block.py "$1" >"qa/blocks/$1-$lo.log" 2>&1 || echo "$1-$lo error"
done
