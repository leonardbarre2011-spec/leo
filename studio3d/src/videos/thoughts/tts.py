"""Free local multi-voice VO with Kokoro (kokoro-onnx).
Usage: python tts.py <model_dir> <out.wav>
Each line: (voice, text, speed, pause_after_s, pitch). pitch > 1 = resample up (kid voice)."""
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro


NAR, MAX, GIRL, DAD, MOM, TEACH, BABY = "am_fenrir", "am_puck", "af_nicole", "am_michael", "af_heart", "bf_emma", "af_bella"

LINES = [
    (NAR, "In this world, everyone's thoughts float above their head.", 1.0, 0.3, 1.0),
    (NAR, "So nobody can keep a secret.", 1.0, 0.45, 1.0),
    (MOM, "Do you like my new haircut?", 1.0, 0.35, 1.0),
    (DAD, "I love it, honey!", 1.0, 1.4, 1.0),
    (NAR, "My baby sister can't even talk yet.", 1.0, 0.25, 1.0),
    (BABY, "Goo gaga.", 0.9, 1.2, 1.3),
    (NAR, "At school, it's even worse.", 1.0, 1.3, 1.0),
    (TEACH, "I love teaching you all!", 1.0, 1.2, 1.0),
    (NAR, "Then the new girl walked in.", 1.0, 0.4, 1.0),
    (NAR, "And above her head...", 0.92, 0.5, 1.0),
    (NAR, "there was nothing.", 0.9, 0.6, 1.0),
    (NAR, "No thoughts. No secrets. Nothing.", 0.95, 0.45, 1.0),
    (NAR, "She sat down right next to me...", 1.0, 0.3, 1.0),
    (NAR, "and my thoughts disappeared too.", 0.95, 0.6, 1.0),
    (GIRL, "Don't scream. Now they can't read us.", 0.95, 0.4, 1.08),
    (MAX, "Who's they?", 1.0, 0.5, 1.12),
    (NAR, "She looked at the teacher.", 0.95, 0.4, 1.0),
    (NAR, "And for one second... her thoughts changed.", 0.92, 1.4, 1.0),
    (NAR, "Part two tomorrow. Follow so you don't miss it.", 1.0, 0.3, 1.0),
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
