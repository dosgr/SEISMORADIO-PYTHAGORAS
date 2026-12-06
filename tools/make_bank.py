#!/usr/bin/env python3
"""Build a compact, locally hosted instrument bank from FluidR3 GM (MIT)."""
import argparse
import ctypes as C
from ctypes.util import find_library
import json
from pathlib import Path
import subprocess

import numpy as np

# General MIDI program, sample roots, loop points for sustained patches.
PATCHES = {
    "piano": (0, range(43, 88, 5), False),
    "harp": (46, range(54, 91, 6), False),
    "strings": (48, range(50, 81, 5), True),
    "violin": (40, range(58, 84, 5), True),
    "cello": (42, range(36, 67, 5), True),
    "horn": (60, range(48, 77, 5), True),
    "pizzicato": (45, range(44, 75, 6), False),
    "timpani": (47, range(41, 58, 4), False),
    "drums": (0, (36, 39, 42, 46, 49), False),
}

RATE = 32000


def make(soundfont, destination):
    lib = C.CDLL(find_library("fluidsynth"))
    def bind(name, result, *args):
        method = getattr(lib, name)
        method.restype, method.argtypes = result, args
        return method
    ptr, i, d, s = C.c_void_p, C.c_int, C.c_double, C.c_char_p
    settings = bind("new_fluid_settings", ptr)()
    setting = bind("fluid_settings_setnum", i, ptr, s, d)
    setting(settings, b"synth.sample-rate", RATE)
    setting(settings, b"synth.gain", .85)
    flag = bind("fluid_settings_setint", i, ptr, s, i)
    for name in (b"synth.reverb.active", b"synth.chorus.active"):
        flag(settings, name, 0)
    synth = bind("new_fluid_synth", ptr, ptr)(settings)
    bank_id = bind("fluid_synth_sfload", i, ptr, s, i)(synth, str(soundfont).encode(), 0)
    if bank_id < 0:
        raise RuntimeError("Unable to load source SoundFont")
    select = bind("fluid_synth_program_select", i, ptr, i, i, i, i)
    note_on = bind("fluid_synth_noteon", i, ptr, i, i, i)
    note_off = bind("fluid_synth_noteoff", i, ptr, i, i)
    stop = bind("fluid_synth_all_sounds_off", i, ptr, i)
    render = bind("fluid_synth_write_float", i, ptr, i, ptr, i, i, ptr, i, i)
    destination.mkdir(parents=True, exist_ok=True)
    metadata = {}
    try:
        for name,(program, roots, sustain) in PATCHES.items():
            channel = 9 if name == "drums" else 0
            if select(synth,channel,bank_id,128 if channel == 9 else 0,program) < 0:
                raise RuntimeError(f"Missing patch {name}")
            metadata[name] = []
            for root in roots:
                stop(synth,channel)
                span = 2.85 if sustain else 4 if name == "piano" else 2.55
                seconds = span if sustain else span+.55
                frames = np.zeros((int(seconds*RATE),2), dtype=np.float32)
                addr = frames.ctypes.data
                start = round(span*RATE)
                note_on(synth,channel,root,81)
                render(synth,start,addr,0,2,addr,1,2)
                if start < len(frames):
                    note_off(synth,channel,root)
                    render(synth,len(frames)-start,addr,2*start,2,addr,2*start+1,2)
                options = {}
                if sustain:
                    # Crossfade the end of one sustained note to an equal-energy section.
                    loop_start, loop_end, ramp = int(.88*RATE), int(2.62*RATE), int(.14*RATE)
                    mix = np.linspace(0,1,ramp,dtype=np.float32)[:,None]
                    frames[loop_end-ramp:loop_end] = (frames[loop_end-ramp:loop_end]*(1-mix)
                                                        + frames[loop_start-ramp:loop_start]*mix)
                    options.update(loopStart=loop_start/RATE, loopEnd=loop_end/RATE)
                else:
                    frames[-int(.2*RATE):] *= np.linspace(1,0,int(.2*RATE),dtype=np.float32)[:,None]
                # The player applies dynamics per note. Protect stereo balance and retain attack.
                maximum = np.max(np.abs(frames))
                if maximum < 1e-5:
                    raise RuntimeError(f"Empty {name} {root}")
                frames *= min(.78/maximum, 5)
                file = f"{name}-{root}.mp3"
                subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(RATE),"-ac","2",
                                "-i","-","-c:a","libmp3lame","-b:a","88k",str(destination/file)],
                               input=frames.astype("<f4").tobytes(), check=True)
                metadata[name].append(dict(root=root,file=file,**options))
    finally:
        bind("delete_fluid_synth",None,ptr)(synth)
        bind("delete_fluid_settings",None,ptr)(settings)
    (destination/"index.json").write_text(json.dumps(metadata,indent=2)+"\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("soundfont",type=Path)
    parser.add_argument("output",type=Path)
    args = parser.parse_args()
    make(args.soundfont,args.output)
