"""Free local multi-voice VO with Kokoro (kokoro-onnx).
Usage: python tts.py <model_dir> <out.wav>
Each line: (voice, text, speed, pause_after_s, pitch). pitch > 1 = resample up (kid voice)."""
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro


ME, BABY, DAD, BULLY, BIRD = "am_puck", "af_sky", "am_michael", "am_onyx", "af_bella"

LINES = [
    (ME, "In this world, everyone has a spirit animal that follows them.", 1.0, 0.35, 1.12),
    (ME, "Mom's is a lion.", 1.0, 0.45, 1.12),
    (ME, "Dad's... is a squirrel.", 0.95, 0.3, 1.12),
    (DAD, "It's a fierce squirrel.", 0.95, 0.45, 1.0),
    (ME, "At school, the bully's spirit animal is a T-Rex.", 1.0, 0.25, 1.12),
    (BULLY, "Lunch money. Now.", 0.95, 0.45, 1.0),
    (ME, "Then my baby sister crawled in.", 1.05, 0.25, 1.12),
    (ME, "Her spirit animal? A tiny parrot.", 1.0, 0.3, 1.12),
    (BULLY, "Ha! A bird?", 1.0, 0.4, 1.0),
    (BABY, "Goo gaga.", 0.95, 0.25, 1.45),
    (ME, "That means: snitch.", 0.95, 0.35, 1.12),
    (BIRD, "Mom! He's stealing lunch money!", 1.05, 0.35, 1.5),
    (ME, "And Mom's lion heard it.", 1.0, 0.45, 1.12),
    (ME, "Now the T-Rex is scared of a parrot.", 1.0, 0.4, 1.12),
    (ME, "Comment YOUR spirit animal.", 1.0, 0.2, 1.12),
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
