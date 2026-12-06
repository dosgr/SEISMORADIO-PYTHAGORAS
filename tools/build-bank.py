#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-only
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from pathlib import Path
import json
import re
import subprocess
import sys
import urllib.parse
import numpy as np
from scipy import signal
from scipy.io import wavfile

sources = Path(sys.argv[1]).resolve()
bank = Path('assets/lab-bank')
bank.mkdir(parents=True,exist_ok=True)
rate = 32000
notes = {'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}

def midi(name):
    match = re.fullmatch(r'([A-G])([#sb]?)(-?\d+)',name)
    step, sign, octave = match.groups()
    return (int(octave)+1)*12 + notes[step] + {'':0,'#':1,'s':1,'b':-1}[sign]

def pack(kind, root, file, source, license_name, layer=0, loop=None):
    target = bank/f'{kind}-{root}-{layer}-{file.stem.split("-")[0]}.mp3'
    is_mono = kind in ('clarinet','bouzouki','cello')
    command = ['ffmpeg','-hide_banner','-v','error','-y','-threads','1','-i',str(file),'-t','5','-ar',str(rate),
               '-ac','1' if is_mono else '2','-codec:a','libmp3lame','-b:a','80k' if is_mono else '112k',str(target)]
    subprocess.run(command,check=True)
    metadata = {'root':root,'file':target.name,'layer':layer,'source':source,'filename':file.name,
                'license':license_name,'inputSha256':sha256(file.read_bytes()).hexdigest(),
                'sha256':sha256(target.read_bytes()).hexdigest()}
    if loop and .2 < loop[0] < loop[1] < 4.95:
        metadata.update(loopStart=round(loop[0],6),loopEnd=round(loop[1],6))
    return kind, metadata

def model(kind, root):
    duration = 3.4 if kind in ('orbit','accordion','flogera') else 2.45
    t = np.arange(round(duration*rate),dtype=np.float64) / rate
    rng=np.random.default_rng(root*11+sum(map(ord,kind)))
    f=440*2**((root-69)/12)
    ph=2*np.pi*f*t
    unit=np.sin(ph)
    ring=False
    if kind in ('laouto','guitar','tzouras','baglamas','santouri'):
        ratios=(1.0,2.001 if kind!='santouri' else 2.008,2.99,4.012,5.032,6.12,8.17)
        amp=(.57,.35,.23,.15,.076,.06,.045)
        out=np.zeros_like(t)
        for i,(r,a) in enumerate(zip(ratios,amp)):
            decay=(1.35+i*.55)*(1.3 if kind=='baglamas' else .86 if kind=='guitar' else 1)
            detune=(1.001 if kind=='guitar' else 1.005+i*.00035)
            out+=a*(np.sin(ph*r+rng.uniform(-1,1))+.41*np.sin(ph*r*detune))*np.exp(-decay*t)
        out+=.035*rng.standard_normal(len(t))*np.exp(-105*t)
        out*=1-np.exp(-420*t)
    elif kind=='daouli':
        out=.7*np.sin(2*np.pi*(56*t+6*(1-np.exp(-28*t))/28))*np.exp(-12*t)
        out+=.27*np.sin(2*np.pi*87.3*t)*np.exp(-18*t)+.18*rng.standard_normal(len(t))*np.exp(-57*t)
        out*=1-np.exp(-650*t)
    elif kind=='flogera':
        out=(unit+.15*np.sin(2*ph)+.06*np.sin(3*ph)+.025*rng.standard_normal(len(t)))*.68
        ring=True
    elif kind=='accordion':
        out=sum((np.sin(ph*n)+.35*np.sin(ph*n*1.004))/(n*n*.7) for n in range(1,8))*.57
        ring=True
    elif kind=='orbit':
        out=(unit+.32*np.sin(ph*1.005)+.15*np.sin(ph*2+.7*np.sin(t*5)))*.53
        ring=True
    elif kind=='bass':
        out=(unit+.26*np.sin(2*ph)+.12*np.sin(3*ph))*np.exp(-1.3*t)
    else:
        bell=kind=='glass'
        out=(unit+.29*np.sin(ph*(2.49 if bell else 2))+.13*np.sin(ph*(4.17 if bell else 3)))*np.exp(-t*(2.9 if bell else 5.3))
    if ring:
        out*=np.minimum(t/.12,1)
    out*=np.minimum((duration-t)/.10,1)
    out *= .72 / max(abs(out))
    target=bank/f'{kind}-{root}-model.mp3'
    subprocess.run(['ffmpeg','-hide_banner','-v','error','-y','-f','f32le','-ar',str(rate),'-ac','1','-i','-',
        '-codec:a','libmp3lame','-b:a','72k',str(target)],input=out.astype('<f4').tobytes(),check=True)
    entry={'root':root,'file':target.name,'layer':0,'source':'Original additive/resonant model, lab/build-bank.py',
           'license':'CC0-1.0 (generated samples)','sha256':sha256(target.read_bytes()).hexdigest()}
    if ring: entry.update(loopStart=.41,loopEnd=2.31)
    return kind,entry

tasks=[]
for f in sorted((sources/'piano').glob('*.mp3')):
    src='https://raw.githubusercontent.com/Tonejs/audio/master/salamander/'+f.name
    tasks.append(('piano',midi(f.stem),f,src,'CC-BY-3.0'))
harp_set={'F3','G3','A3','C4','D4','F4','G4','A4','C5','D5','F5','G5','A5','C6','D6'}
for f in sorted((sources/'harp').glob('*/samples/*.flac')):
    root,layer=f.stem.split('_')
    if root in harp_set:
        tasks.append(('harp',midi(root),f,'https://freepats.zenvoid.org/OrchestralStrings/harp.html','CC0-1.0',
                      (3 if layer.startswith('f') else 0)+int(layer[-1])))
vsco='https://raw.githubusercontent.com/sgossner/VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/'
for f in sorted((sources/'cello').glob('*.wav')):
    _,root,layer,_=f.stem.split('_')
    upstream=vsco+urllib.parse.quote('Strings/Cello Section/susvib/'+f.name)
    tasks.append(('cello',midi(root),f,upstream,'CC0-1.0',int(layer[-1]),(.55,2.10)))
clarinet=next((sources/'clarinet').glob('*/*.sfz'))
for region in clarinet.read_text().split('<region>')[1:]:
    fields=dict(re.findall(r'(\w+)=(\S+)',region))
    f=clarinet.parent/fields['sample']
    sample_rate=wavfile.read(f)[0]
    loop=tuple(int(fields[key])/sample_rate for key in ('loop_start','loop_end'))
    tasks.append(('clarinet',int(fields['pitch_keycenter']),f,'https://freepats.zenvoid.org/Reed/clarinet.html','CC0-1.0',0,loop))
bouzouki_file=sources/'bouzouki/sources.json'
if bouzouki_file.exists():
    (bank/'bouzouki-sources.json').write_bytes(bouzouki_file.read_bytes())
    for item in json.loads(bouzouki_file.read_text()):
        tasks.append(('bouzouki',item['root'],sources/'bouzouki'/item['file'],item['page'],'CC0-1.0',item['layer']))
models={
 'flogera':[62,69,76,83],'laouto':[45,51,57,63,69],'santouri':[60,66,72,78,84],
 'daouli':[36],'baglamas':[60,66,72,78,84],'tzouras':[55,61,67,73,79],
 'guitar':[43,49,55,61,67],'accordion':[48,55,62,69,76],
 'bass':[33,39,45,51],'glass':[57,63,69,75,81],'orbit':[48,55,62,69,76],'pluck':[55,61,67,73,79,85],
}
if not any(task[0]=='bouzouki' for task in tasks):
    models['bouzouki']=[55,61,67,73,79,85]
index={}
with ThreadPoolExecutor(5) as pool:
    recorded=pool.map(lambda task:pack(*task),tasks)
    synthesized=pool.map(lambda task:model(*task),((key,root) for key,roots in models.items() for root in roots))
    for group in (recorded,synthesized):
        for kind,item in group:index.setdefault(kind,[]).append(item)
for values in index.values():
    values.sort(key=lambda x:(x['root'],x['layer'],x['file']))
(bank/'index.json').write_text(json.dumps(index,indent=2)+'\n')

# A short synthetic stereo room. Direct sound is mixed separately by the player.
rng=np.random.default_rng(1263)
impulse=np.zeros((round(1.65*rate),2))
t=np.arange(len(impulse))/rate
for channel in range(2):
    filtered=signal.sosfilt(signal.butter(2,[150,4600],fs=rate,btype='bandpass',output='sos'),rng.standard_normal(len(t)))
    impulse[:,channel]=.009*filtered*np.exp(-4.9*t)*np.minimum(np.maximum((t-.034)*69,0),1)
    for delay,level in zip([.023,.041,.067,.096,.138,.187],[.22,.15,.097,.083,.05,.034]):
        impulse[round((delay+channel*.004)*rate),channel]+=level
wavfile.write(bank/'room.wav',rate,np.asarray(impulse*32767,dtype='<i2'))
print({name:len(entries) for name,entries in index.items()})
