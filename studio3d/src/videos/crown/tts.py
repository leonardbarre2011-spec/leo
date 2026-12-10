"""Free local multi-voice VO with Kokoro (kokoro-onnx).
Usage: python tts.py <model_dir> <out.wav>
Each line: (voice, text, speed, pause_after_s, pitch). pitch > 1 = resample up (kid voice)."""
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro


ME, BABY, DAD, NEW = "am_puck", "af_sky", "am_michael", "am_echo"

LINES = [
    (ME, "In this world, a crown appears over whoever's really in charge.", 1.0, 0.35, 1.12),
    (ME, "Dad says he's the boss of this house.", 1.0, 0.2, 1.12),
    (DAD, "I'm the boss!", 0.95, 0.4, 1.0),
    (ME, "No crown.", 0.9, 0.45, 1.12),
    (ME, "Mom? Crown.", 1.0, 0.45, 1.12),
    (ME, "At school, the principal? No crown.", 1.0, 0.3, 1.12),
    (ME, "The lunch lady? Golden crown.", 1.0, 0.45, 1.12),
    (ME, "Then a new kid snatched every crown in school.", 1.05, 0.2, 1.12),
    (NEW, "I rule this school now!", 1.0, 0.45, 1.15),
    (ME, "Twenty crowns. On one head.", 1.0, 0.45, 1.12),
    (ME, "Then my baby sister crawled in.", 1.05, 0.25, 1.12),
    (BABY, "Goo gaga.", 0.95, 0.25, 1.45),
    (ME, "That means: kneel.", 0.95, 0.45, 1.12),
    (ME, "Every crown flew off his head... and landed on hers.", 1.0, 0.45, 1.12),
    (ME, "Now she runs the house, the school, and the whole city.", 1.0, 0.4, 1.12),
    (ME, "Comment who wears the crown in YOUR house.", 1.0, 0.2, 1.12),
]

model_dir, out = sys.argv[1], sys.argv[2]
k = Kokoro(f"{model_dir}/kokoro-v1.0.onnx", f"{model_dir}/voices-v1.0.bin")
parts, sr = [], 24000
spans, cur = [], 0.0
for voice, text, speed, pause, pitch in LINES:
    a, sr = k.create(text, voice=voice, speed=speed / pitch, lang="en-us")
    if pitch != 1:
        n = int(len(a) / pitch)
        a = np.interp(np.linspace(0, len(a) - 1, n), np.arange(len(a)), a).astype(np.float32)
    # small level match between voices
    a = a / (np.sqrt(np.mean(a**2)) + 1e-9) * 0.08
    spans.append((round(cur, 3), round(cur + len(a) / sr, 3), text))
    cur += len(a) / sr + int(pause * sr) / sr
    parts += [a, np.zeros(int(pause * sr), dtype=np.float32)]
full = np.concatenate(parts)
full = full / max(1.0, np.abs(full).max() / 0.95)
sf.write(out, full, sr)
import json
json.dump(spans, open(out + ".lines.json", "w"))
print(out, len(full) / sr)
