set -eu
for prog in original focus wind sleep meditation
do
 PROGRAM=$prog python dev/allprograms.py "$1" 0 1 >qa/sound/"$1-$prog.log"
done
