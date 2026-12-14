"""Free local multi-voice VO with Kokoro (kokoro-onnx).
Usage: python tts.py <model_dir> <out.wav>
Each line: (voice, text, speed, pause_after_s, pitch). pitch > 1 = resample up (kid voice)."""
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro


NAR, MAX, GIRL, DAD, MOM, TEACH, BABY = "am_fenrir", "am_puck", "af_nicole", "am_michael", "af_heart", "bf_emma", "af_bella"

LINES = [
    (NAR, "Part two. The teacher's thoughts said: target found.", 1.0, 0.35, 1.0),
    (NAR, "And she was looking right at us.", 1.0, 0.4, 1.0),
    (TEACH, "Nova, sweetie... why is your head so quiet?", 0.95, 0.4, 1.0),
    (GIRL, "Run.", 0.9, 0.35, 1.08),
    (NAR, "We ran.", 1.0, 0.3, 1.0),
    (NAR, "And behind us... every thought in the school turned red.", 0.97, 0.6, 1.0),
    (NAR, "We made it to my house.", 1.0, 0.35, 1.0),
    (GIRL, "They're not teachers. They collect secrets.", 0.95, 0.35, 1.08),
    (MAX, "Then why can't they read you?", 1.0, 0.35, 1.12),
    (GIRL, "Because I used to be one of them.", 0.9, 0.9, 1.08),
    (NAR, "Then someone knocked.", 0.95, 0.45, 1.0),
    (NAR, "It was her.", 0.9, 0.9, 1.0),
    (NAR, "Then my baby sister crawled to the door.", 1.0, 0.3, 1.0),
    (BABY, "Goo gaga.", 0.9, 0.5, 1.3),
    (NAR, "And her thought was so big, it filled the whole room.", 1.0, 0.7, 1.0),
    (NAR, "The teacher ran faster than we did.", 1.0, 1.5, 1.0),
    (GIRL, "Your sister... is the boss of all of them.", 0.92, 0.6, 1.08),
    (NAR, "Part three? Comment three and follow.", 1.0, 0.3, 1.0),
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
