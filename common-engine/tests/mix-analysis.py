"""Measure full mixes, old vs Atlas, before personal listening gain."""
import json
import re
import subprocess
import sys
from pathlib import Path
import numpy as np

def analyze(directory,edition):
    root=Path(directory)
    settings=json.loads((root/'render-metrics.json').read_text())
    for item in settings:
        rate=item['sampleRate']
        path=root/(item['channel']+'--'+item['program']+'.s16le')
        stereo=np.fromfile(path,dtype='<i2').reshape(-1,2).astype(np.float64)/32768
        channel=stereo.mean(axis=1)
        n=4096
        chunks=np.lib.stride_tricks.sliding_window_view(channel,n)[::2048].copy()
        spectra=np.abs(np.fft.rfft(chunks*np.hanning(n),axis=1))**2
        frequencies=np.fft.rfftfreq(n,1/rate)
        power=spectra.sum(axis=0)
        total=power.sum()
        assert total>0 and len(channel)/rate==item['seconds']
        raw=['ffmpeg','-hide_banner','-nostdin','-f','s16le','-ar',str(rate),'-ac','2','-i',str(path)]
        meter=subprocess.run(raw+['-af','ebur128=peak=true','-f','null','-'],
                             capture_output=True,check=True,text=True).stderr.split('Summary:')[-1]
        lufs=float(re.search(r'I:\s+(-?[\d.]+) LUFS',meter)[1])
        true_peak=float(re.search(r'Peak:\s+(-?[\d.]+) dBFS',meter)[1])
        lra=float(re.search(r'LRA:\s+(-?[\d.]+) LU',meter)[1])
        frames=stereo.reshape(-1,441,2)
        windows=np.sqrt((frames**2).mean(axis=(1,2)))[50:-150]
        jump=20*np.diff(np.log10(np.maximum(windows,.0001)))
        bands=[(0,40),(40,250),(250,2000),(2000,6000),(6000,22051)]
        stereo_correlation=float(np.corrcoef(stereo.T)[0,1])
        mid=np.square(stereo[:,0]+stereo[:,1]).sum()
        side=np.square(stereo[:,0]-stereo[:,1]).sum()
        yield {**item,'edition':edition,'lufs':lufs,'truePeakDbTP':true_peak,'loudnessRangeLU':lra,
               'stereoCorrelation':round(stereo_correlation,4),
               'sideToMidDb':round(float(10*np.log10(max(side,1e-14)/max(mid,1e-14))),2),
               'centroidHz':round(np.dot(frequencies,power)/total,1),
               'bandEnergyFractions':[round(power[(frequencies>=start)&(frequencies<stop)].sum()/total,6) for start,stop in bands],
               'clippedSamples':int(np.count_nonzero(np.abs(stereo)>=.999)),
               'interiorAbsRmsJumpDbP99':round(float(np.percentile(np.abs(jump),99)),2)}
report=[item for edition,directory in zip(sys.argv[1::2],sys.argv[2::2],strict=True)
        for item in analyze(directory,edition)]
print(json.dumps({'bandHz':[0,40,250,2000,6000,22051],'clips':report},ensure_ascii=False,indent=2))
