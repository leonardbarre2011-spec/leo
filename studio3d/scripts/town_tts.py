"""Single-narrator Kokoro VO for "In this town" videos.
Usage: python town_tts.py <model_dir> <script.txt> <out.wav> [voice]
script.txt lines: "pause_after|text" or "pause_after|speed|text"."""
import json
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

model_dir, script, out = sys.argv[1:4]
voice = sys.argv[4] if len(sys.argv) > 4 else "am_fenrir"
k = Kokoro(f"{model_dir}/kokoro-v1.0.onnx", f"{model_dir}/voices-v1.0.bin")
parts, spans, cur, sr = [], [], 0.0, 24000
for raw in open(script):
    raw = raw.strip()
    if not raw:
        continue
    f = raw.split("|")
    pause, speed, text = (float(f[0]), 1.0, f[1]) if len(f) == 2 else (float(f[0]), float(f[1]), f[2])
    a, sr = k.create(text, voice=voice, speed=speed, lang="en-us")
    a = a / (np.sqrt(np.mean(a**2)) + 1e-9) * 0.08
    spans.append((round(cur, 3), round(cur + len(a) / sr, 3), text))
    cur += len(a) / sr + int(pause * sr) / sr
    parts += [a, np.zeros(int(pause * sr), dtype=np.float32)]
full = np.concatenate(parts)
full = full / max(1.0, np.abs(full).max() / 0.95)
sf.write(out, full, sr)
json.dump(spans, open(out + ".lines.json", "w"))
print(out, round(len(full) / sr, 2))
