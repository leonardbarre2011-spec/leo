"""Sound bed for 'The Bell': low drone, sparse piano, church-bell tolls, wind, final silence.
Usage: python3 gen_music_bell.py [build_bell]"""
import json, os, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(HERE, sys.argv[1] if len(sys.argv) > 1 else "build_bell")
tl = json.load(open(os.path.join(BUILD, "timeline.json")))
S = {s["id"]: s for s in tl["shots"]}
SR = 44100
D = tl["duration"] + 0.5
N = int(SR * D)
t = np.arange(N) / SR
rng = np.random.default_rng(7)
out = np.zeros((N, 2))
midi = lambda m: 440 * 2 ** ((m - 69) / 12)


def add(sig, at, gain=1.0, pan=0.5):
    s0 = int(at * SR)
    n = min(len(sig), N - s0)
    if n <= 0 or s0 < 0:
        return
    out[s0:s0 + n, 0] += sig[:n] * gain * (1 - pan) * 2
    out[s0:s0 + n, 1] += sig[:n] * gain * pan * 2


def bell(f0=110.0, dur=7.0):
    tt = np.arange(int(dur * SR)) / SR
    # church bell partials (hum, prime, tierce, quint, nominal...) with decays
    parts = [(0.5, 1.0, 0.35), (1.0, 0.8, 0.5), (1.183, 0.6, 0.7), (1.506, 0.4, 0.9), (2.0, 0.7, 1.0), (2.514, 0.3, 1.6), (2.662, 0.25, 1.8), (3.011, 0.2, 2.2), (4.166, 0.12, 3.0)]
    sig = np.zeros_like(tt)
    for r, a, dec in parts:
        sig += a * np.sin(2 * np.pi * f0 * r * tt + rng.uniform(0, 6)) * np.exp(-tt * dec) * (1 + 0.02 * np.sin(2 * np.pi * 1.3 * tt))
    sig += rng.standard_normal(len(tt)) * np.exp(-tt * 60) * 0.4  # strike
    return sig / 3


def piano(m, dur=2.5):
    tt = np.arange(int(dur * SR)) / SR
    f = midi(m)
    s = sum(np.sin(2 * np.pi * f * k * tt) * np.exp(-tt * (1.5 + k)) / k for k in range(1, 6))
    return s * np.minimum(1, tt * 200)


# drone (whole piece, swells later)
sw = 0.5 + 0.5 * np.clip((t - S["field"]["start"]) / 20, 0, 1)
drone = (np.sin(2 * np.pi * 55 * t) + 0.6 * np.sin(2 * np.pi * 82.5 * t + 1) + 0.3 * np.sin(2 * np.pi * 110.4 * t)) * 0.03 * sw
drone *= 0.8 + 0.2 * np.sin(2 * np.pi * 0.07 * t)
out += drone[:, None]
# wind noise
w = np.convolve(rng.standard_normal(N), np.ones(400) / 400, mode="same")
w *= (0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * t)) * 0.5
out[:, 0] += w * 0.5; out[:, 1] += np.roll(w, 500) * 0.5

# sparse piano (D minor) until 'long'
notes = [62, 65, 69, 67, 65, 64, 62, 57]
tb, k = 0.8, 0
while tb < S["long"]["start"]:
    add(piano(notes[k % len(notes)]), tb, 0.05, 0.4 + 0.2 * (k % 2)); k += 1; tb += 1.6

# bell tolls
freeze_w = next((w for w in S["freeze"]["words"] if w["w"].lower() == "freeze"), None)
first = freeze_w["t"] - 0.15 if freeze_w else S["freeze"]["start"] + 1
add(bell(), S["tower"]["start"] + 1.2, 0.35, 0.6)        # distant, intro
add(bell(), first, 0.6, 0.5)
add(bell(), S["bell"]["start"] + 0.4, 0.55, 0.45)
for i, w in enumerate([w for w in S["rang"]["words"] if w["w"].lower() == "rang"]):
    add(bell(), w["t"] - 0.05, 0.6 + 0.1 * i, 0.5)
add(bell(dur=6), S["long"]["start"] + 0.6, 0.45, 0.5)
add(bell(dur=6), S["noticed"]["start"] + 0.5, 0.35, 0.5)
add(bell(dur=6), S["facing"]["start"] + 0.8, 0.3, 0.5)
add(bell(dur=6), S["except"]["start"] + 0.7, 0.25, 0.5)
# heartbeat-ish low pulses on behind/smile
for i in range(10):
    at = S["behind"]["start"] + i * 0.75
    tt = np.arange(int(0.3 * SR)) / SR
    add(np.sin(2 * np.pi * 50 * tt) * np.exp(-tt * 18), at, 0.5)
# final stinger on 'smiling' then hard silence at the cut
last = S["smile"]["words"][-1]
st = last["t"] + last["d"] - 0.1
tt = np.arange(int(1.5 * SR)) / SR
sting = (sum(np.sin(2 * np.pi * midi(m) * tt) for m in (74, 75, 80.5)) * np.exp(-tt * 1.2) * 0.08
         + np.sin(2 * np.pi * (35 + 30 * np.exp(-tt * 6)) * tt) * np.exp(-tt * 2) * 0.5)
add(sting, st, 1.0)
cut = last["t"] + last["d"] + 1.4
out[int(cut * SR):] = 0

for d, g in ((0.029, 0.35), (0.043, 0.3), (0.067, 0.25), (0.101, 0.2), (0.157, 0.15), (0.241, 0.1)):
    nd = int(d * SR)
    out[nd:, 0] += out[:-nd, 1] * g
    out[nd:, 1] += out[:-nd, 0] * g
out[int(cut * SR):] = 0
out /= np.abs(out).max() / 0.8
with wave.open(os.path.join(BUILD, "music.wav"), "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((out * 32767).astype(np.int16).tobytes())
print("ok", D)
