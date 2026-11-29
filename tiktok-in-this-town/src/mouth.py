"""Mouth-open envelope for lip-sync: python3 src/mouth.py <ep>  -> build/<ep>/mouth.json (30 values / s, 0..1)."""
import json, os, sys, wave
import numpy as np
EP = sys.argv[1]; B = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "build", EP)
w = wave.open(os.path.join(B, "voice.wav")); sr = w.getframerate(); ch = w.getnchannels()
x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
if ch > 1: x = x.reshape(-1, ch).mean(1)
hop = sr // 30; n = len(x) // hop
rms = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) for i in range(n)])
ref = np.percentile(rms[rms > 1e-4], 90) if np.any(rms > 1e-4) else 1
v = np.clip((rms / ref - 0.12) / 0.88, 0, 1)
v = np.convolve(v, [0.25, 0.5, 0.25], mode="same")            # tiny smoothing, keep syllable flaps
json.dump([round(float(a), 3) for a in v], open(os.path.join(B, "mouth.json"), "w"))
print("mouth ok", EP, n, "frames")
