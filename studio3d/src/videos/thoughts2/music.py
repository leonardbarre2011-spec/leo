"""Procedural emotional underscore (no samples): soft detuned pad chords + piano-like plucks,
swelling during the confession. Mixes under the VO mix.  python3 music.py <vo.mp3> <out.mp3>"""
import subprocess
import sys

import numpy as np

SR = 44100
vo, out = sys.argv[1], sys.argv[2]
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", vo]).decode())
n = int(dur * SR) + SR
t = np.arange(n) / SR

def hz(m):
    return 440 * 2 ** ((m - 69) / 12)

# Am - F - C - G  (2.4 s each)
CH = [[57, 60, 64, 69], [53, 57, 60, 65], [50, 57, 62, 65], [52, 56, 59, 64]]
BAR = 2.4
pad = np.zeros(n)
pl = np.zeros(n)
rng = np.random.default_rng(3)
for i in range(int(dur / BAR) + 2):
    c = CH[i % 4]
    a, b = int(i * BAR * SR), int((i + 1) * BAR * SR + 0.6 * SR)
    b = min(b, n)
    if a >= n:
        break
    tt = np.arange(b - a) / SR
    env = np.minimum(1, tt / 0.8) * np.minimum(1, np.maximum(0, (BAR + 0.6 - tt) / 0.8))
    for m in c:
        for d in (-0.08, 0.0, 0.08):
            f = hz(m) * 2 ** (d / 12)
            pad[a:b] += env * (np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(4 * np.pi * f * tt)) / 12
    # plucks: arpeggio, 4 per bar
    for k in range(4):
        m = c[(k * 2 + i) % 4] + 12
        s = a + int(k * BAR / 4 * SR)
        L = min(int(1.6 * SR), n - s)
        if L <= 0:
            continue
        tp = np.arange(L) / SR
        f = hz(m)
        pl[s : s + L] += np.exp(-tp * 3.2) * (np.sin(2 * np.pi * f * tp) + 0.4 * np.sin(4 * np.pi * f * tp) * np.exp(-tp * 6)) * 0.22

# soft lowpass on pad
k = 40
pad = np.convolve(pad, np.ones(k) / k, mode="same")
# simple reverb on plucks
rev = np.zeros(n)
for dly, g in ((0.11, 0.35), (0.23, 0.25), (0.37, 0.18), (0.53, 0.12)):
    d = int(dly * SR)
    rev[d:] += pl[:-d] * g
mus = pad * 0.9 + (pl + rev) * 0.8
# level automation: quiet bed, swell for the confession (38-49 s), soft out
lvl = np.full(n, 0.35)
def ramp(a, b, v0, v1):
    i0, i1 = int(a * SR), int(b * SR)
    lvl[i0:i1] = np.linspace(v0, v1, i1 - i0)
    lvl[i1:] = v1
ramp(7.2, 7.5, 0.35, 0.55)     # the chase
ramp(11.9, 12.8, 0.55, 0.22)   # safe at home
ramp(20.7, 21.0, 0.22, 0.0)    # the knock: silence
ramp(23.7, 28.2, 0.05, 0.55)   # baby build
ramp(29.8, 31.0, 0.55, 0.15)
ramp(35.8, 36.6, 0.15, 0.45)
ramp(dur - 1.2, dur, 0.45, 0.0)
mus *= lvl
mus /= np.abs(mus).max() + 1e-9
mus *= 0.5
import wave
w = (np.clip(mus, -1, 1) * 32767).astype(np.int16)
tmp = out + ".music.wav"
with wave.open(tmp, "wb") as f:
    f.setnchannels(1)
    f.setsampwidth(2)
    f.setframerate(SR)
    f.writeframes(w.tobytes())
subprocess.check_call(["ffmpeg", "-loglevel", "error", "-y", "-i", vo, "-i", tmp, "-filter_complex", "[1]volume=-10dB[m];[0][m]amix=inputs=2:duration=first:normalize=0[a]", "-map", "[a]", "-b:a", "192k", out])
print("music mixed", out, dur)
