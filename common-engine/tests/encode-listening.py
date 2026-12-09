from pathlib import Path
import concurrent.futures
import re
import json
import subprocess
import sys

source=Path(sys.argv[1])
out=Path(sys.argv[2])
out.mkdir(parents=True,exist_ok=True)
render=json.loads((source/'render-metrics.json').read_text())
assert len(render)==25

def encode(row):
    stem=row['channel']+'--'+row['program']
    src=source/(stem+'.s16le')
    target=out/(stem+'.mp3')
    args=['ffmpeg','-hide_banner','-nostdin','-f','s16le','-ar','44100','-ac','2','-i',str(src)]
    def metrics(options):
        meter=subprocess.run(options+['-af','ebur128=peak=true','-f','null','-'],
                             capture_output=True,check=True,text=True).stderr.split('Summary:')[-1]
        integrated=re.search(r'I:\s+(-?[\d.]+) LUFS',meter)
        peak=re.search(r'Peak:\s+(-?[\d.]+) dBFS',meter)
        assert integrated and peak
        return float(integrated[1]),float(peak[1])

    original_lufs,original_peak=metrics(args)
    gain=min(-24-original_lufs,-2-original_peak)
    subprocess.run(args+['-loglevel','error','-y','-af',f'volume={gain:.2f}dB',
                        '-c:a','libmp3lame','-q:a','2','-metadata','title='+stem,
                        '-metadata','artist=SEISMORADIO Infinite Orchestra',str(target)],check=True)
    lufs,peak=metrics(['ffmpeg','-hide_banner','-nostdin','-i',str(target)])
    assert peak<0
    row.update(file=target.name,integratedLUFS=lufs,truePeakDbTP=peak,reviewGainDb=gain,
               originalIntegratedLUFS=original_lufs,originalTruePeakDbTP=original_peak)
    return row

with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
    results=list(pool.map(encode,render))
(out/'measurements.json').write_text(json.dumps(results,indent=2))
for axis in ['integratedLUFS','truePeakDbTP']:
    print(axis,min(r[axis] for r in results),max(r[axis] for r in results))
