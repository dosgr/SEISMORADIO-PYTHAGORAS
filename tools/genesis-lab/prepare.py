# SPDX-License-Identifier: AGPL-3.0-only
import io, zipfile, sys, json
import soundfile as sf, numpy as np, parselmouth as pm
from scipy.signal import resample_poly

z = zipfile.ZipFile(sys.argv[1])
rows = []
files = []
for n in sorted(z.namelist()):
    if (
        not n.startswith("FULL/")
        or not any("/" + a + "/straight/" in n for a in ("scales", "arpeggios"))
        or not n.endswith(".wav")
        or n[-5] not in "aeiou"
    ):
        continue
    y, s = sf.read(io.BytesIO(z.read(n)))
    y = resample_poly(y, 16000, s)
    p = pm.Sound(y, 16000).to_pitch(time_step=0.04, pitch_floor=85, pitch_ceiling=800)
    sex = float("female" in n)
    val = int("/arpeggios/" in n)
    start = len(rows)
    for t, f in zip(p.xs(), p.selected_array["frequency"]):
        i = round(t * 16000)
        if not 95 < f < 650 or i < 480 or i + 480 > len(y):
            continue
        spec = np.abs(np.fft.rfft(y[i - 480 : i + 480] * np.hanning(960), 4096))
        if spec.max() < 0.3:
            continue
        h = f * np.arange(1, 25)
        amps = np.interp(h, np.arange(len(spec)) * 16000 / 4096, spec, right=0)
        db = np.maximum(-60, 20 * np.log10(amps / (np.linalg.norm(amps) + 1e-8) + 1e-6))
        rows.append(
            [
                val,
                sex,
                np.log2(f / 260),
                *np.eye(5)["aeiou".index(n[-5])],
                *(db + 30) / 30,
            ]
        )
    files.append([n, len(rows) - start])
np.savez_compressed("training/frames.npz", frames=np.array(rows, "f"))
json.dump(files, open("training/sources.json", "w"), indent=1)
print(len(rows), len(files))
