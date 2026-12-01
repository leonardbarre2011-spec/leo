"""Synthesize an eerie ambient bed (pad + music box + final hit) -> build/music.wav"""
import json, os, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(HERE, sys.argv[1] if len(sys.argv) > 1 else "build")
tl = json.load(open(os.path.join(BUILD, "timeline.json")))
SR = 44100
D = tl["duration"] + 0.5
N = int(SR * D)
t = np.arange(N) / SR
rng = np.random.default_rng(4)
shots = {s["id"]: s for s in tl["shots"]}

def midi(m): return 440 * 2 ** ((m - 69) / 12)

def env_adsr(n, a, r):
    e = np.ones(n)
    na, nr = min(int(a * SR), n // 2), min(int(r * SR), n // 2)
    e[:na] = np.linspace(0, 1, na)
    e[-nr:] *= np.linspace(1, 0, nr)
    return e

out = np.zeros((N, 2))

# --- pad: chord progression in A minor, 4 chords cycling every ~3.8s
chords = [[45, 57, 60, 64], [41, 53, 57, 60], [43, 55, 59, 62], [40, 52, 56, 59]]
seg = 3.8
for i in range(int(D / seg) + 1):
    ch = chords[i % 4]
    s0 = int(i * seg * SR); n = int((seg + 1.5) * SR)
    n = min(n, N - s0)
    if n <= 0: break
    tt = np.arange(n) / SR
    sig = np.zeros(n)
    for m in ch:
        f = midi(m)
        for det in (-0.12, 0.0, 0.13):
            ff = f * 2 ** (det / 12)
            sig += np.sin(2 * np.pi * ff * tt + rng.uniform(0, 6)) * 0.5
            sig += np.sin(2 * np.pi * ff * 2 * tt) * 0.08
    sig *= env_adsr(n, 1.4, 1.6) * (0.85 + 0.15 * np.sin(2 * np.pi * 0.3 * tt))
    out[s0:s0 + n, 0] += sig * 0.018
    out[s0:s0 + n, 1] += sig * 0.018

# --- music box melody (sparse, A minor), stops in the "stuck" shot then returns detuned
mel = [76, 72, 69, 71, 72, 71, 69, 64, 76, 74, 72, 71, 69, 71, 72, 64]
step = 0.95
stop_at = shots["stuck"]["start"]
resume = shots["key"]["start"]
k = 0
tb = 0.6
while tb < D - 6:
    if stop_at <= tb < resume:
        tb += step; continue
    m = mel[k % len(mel)]; k += 1
    f = midi(m) * (2 ** (-0.35 / 12) if tb >= resume else 1)
    s0 = int(tb * SR); n = min(int(2.2 * SR), N - s0)
    tt = np.arange(n) / SR
    env = np.exp(-tt * 3.2)
    note = (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(2 * np.pi * f * 3.01 * tt) * np.exp(-tt * 6)
            + 0.2 * np.sin(2 * np.pi * f * 5.4 * tt) * np.exp(-tt * 12)) * env
    pan = 0.5 + 0.3 * np.sin(k)
    out[s0:s0 + n, 0] += note * 0.05 * (1 - pan) * 2
    out[s0:s0 + n, 1] += note * 0.05 * pan * 2
    tb += step * (2 if k % 4 == 0 else 1)

# --- low drone that swells during stuck/pull/out (tension)
a, b = shots["stuck"]["start"], shots["out"]["end"]
m = (t > a) & (t < b)
sw = np.clip((t - a) / (b - a), 0, 1) * np.clip((b - t) / 0.8, 0, 1)
drone = (np.sin(2 * np.pi * 55 * t) + 0.5 * np.sin(2 * np.pi * 55.7 * t) + 0.3 * np.sin(2 * np.pi * 82.4 * t)) * sw * 0.09
out[:, 0] += drone; out[:, 1] += drone

# --- rope creak on stuck shot
cs = shots["stuck"]["start"] + 0.4
for i in range(5):
    s0 = int((cs + i * 0.75) * SR); n = int(0.35 * SR)
    tt = np.arange(n) / SR
    fr = 180 + 60 * np.sin(tt * 30)
    cr = np.sign(np.sin(2 * np.pi * np.cumsum(fr) / SR)) * np.exp(-tt * 6) * (rng.random(n) * 0.5 + 0.5)
    out[s0:s0 + n] += (cr * 0.025)[:, None]

# --- night: everything drops out, sub hit + riser when eyes open
night = shots["night"]
duck_t = night["start"]
duck = np.clip(1 - (t - duck_t) / 0.6, 0.12, 1)
out *= duck[:, None]
last = night["words"][-1]
eyes_t = last["t"] + last["d"] + 0.25
# riser before
s0 = int((eyes_t - 1.6) * SR); n = int(1.6 * SR)
tt = np.arange(n) / SR
noise = rng.standard_normal(n)
riser = np.convolve(noise, np.ones(30) / 30, mode="same") * (tt / 1.6) ** 2 * 0.12
out[s0:s0 + n] += riser[:, None]
# hit
s0 = int(eyes_t * SR); n = min(int(3.5 * SR), N - s0)
tt = np.arange(n) / SR
hit = (np.sin(2 * np.pi * (38 + 40 * np.exp(-tt * 8)) * tt) * np.exp(-tt * 1.3) * 0.55
       + rng.standard_normal(n) * np.exp(-tt * 9) * 0.08)
dis = (np.sin(2 * np.pi * midi(63) * tt) + np.sin(2 * np.pi * midi(64.3) * tt) + np.sin(2 * np.pi * midi(70) * tt)) * np.exp(-tt * 0.9) * 0.04
out[s0:s0 + n, 0] += hit + dis
out[s0:s0 + n, 1] += hit + dis * 0.8

# --- simple stereo reverb (feedback delays)
for d, g in ((0.031, 0.35), (0.047, 0.3), (0.071, 0.25), (0.113, 0.2), (0.173, 0.15)):
    nd = int(d * SR)
    out[nd:, 0] += out[:-nd, 1] * g
    out[nd:, 1] += out[:-nd, 0] * g

# fade out end
fe = int(0.4 * SR)
out[-fe:] *= np.linspace(1, 0, fe)[:, None]
out /= max(1e-6, np.abs(out).max()) / 0.8
pcm = (out * 32767).astype(np.int16)
with wave.open(os.path.join(BUILD, "music.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("music", D)
