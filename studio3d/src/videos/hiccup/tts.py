"""Free local multi-voice VO with Kokoro (kokoro-onnx).
Usage: python tts.py <model_dir> <out.wav>
Each line: (voice, text, speed, pause_after_s, pitch). pitch > 1 = resample up (kid voice)."""
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro


DAD, KID, TEACH, GRAN = "am_fenrir", "am_puck", "af_bella", "bf_emma"

LINES = [
    (DAD, "Every time my son hiccups...", 1.0, 0.25, 1),
    (KID, "Hic!", 1.0, 0.35, 1.35),
    (DAD, "gravity turns off.", 0.95, 0.5, 1),
    (DAD, "Breakfast? On the ceiling.", 1.0, 0.4, 1),
    (DAD, "The dog learned to swim... in the air.", 1.05, 0.45, 1),
    (DAD, "Then he hiccuped during a math test.", 1.08, 0.3, 1),
    (TEACH, "Pencils down!", 1.0, 0.2, 1),
    (KID, "Hic!", 1.0, 0.35, 1.35),
    (DAD, "Thirty kids. Stuck to the ceiling. For an hour.", 1.05, 0.45, 1),
    (DAD, "We tried everything. Water. Scaring him. Holding his breath.", 1.1, 0.3, 1),
    (KID, "Hic!", 1.0, 0.4, 1.35),
    (DAD, "Now we sleep strapped to the bed.", 1.02, 0.45, 1),
    (DAD, "And grandma just gave him a soda.", 1.0, 0.25, 1),
    (GRAN, "Drink up, sweetie!", 1.0, 0.4, 1.05),
    (DAD, "Comment if we should run.", 1.05, 0.2, 1),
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
