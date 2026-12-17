set -eu
export PROGRAM=focus
for engine in paired atlas;do
 python dev/allprograms.py "$engine" 0 1 >tmp/"$engine"-focus.log
 if grep -q '^FAIL' tmp/"$engine"-focus.log;then exit 1;fi
 cp tmp/"$engine"-focus.log qa/sound/
done
python dev/classic.py paired 0 1 >qa/classic-focus.log
