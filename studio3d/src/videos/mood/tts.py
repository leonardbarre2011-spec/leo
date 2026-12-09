"""Free local multi-voice VO with Kokoro (kokoro-onnx).
Usage: python tts.py <model_dir> <out.wav>
Each line: (voice, text, speed, pause_after_s, pitch). pitch > 1 = resample up (kid voice)."""
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro


ME, BABY, TEACH, DAD = "am_puck", "af_sky", "af_bella", "am_michael"

LINES = [
    (ME, "In this world, your hair glows the color of your mood.", 1.0, 0.35, 1.12),
    (ME, "Dad steps on a Lego?", 1.05, 0.15, 1.12),
    (DAD, "AAAH!", 1.0, 0.2, 1.0),
    (ME, "Red.", 1.0, 0.3, 1.12),
    (ME, "Mom sees a puppy? Pink.", 1.0, 0.35, 1.12),
    (ME, "My baby sister's hair is always gold.", 1.0, 0.25, 1.12),
    (BABY, "Goo gaga.", 0.95, 0.25, 1.45),
    (ME, "That means: I'm the boss.", 0.95, 0.45, 1.12),
    (ME, "Then we got a new teacher.", 1.05, 0.2, 1.12),
    (TEACH, "Good morning, my sweet little angels!", 1.0, 0.35, 1.0),
    (ME, "But her hair was pitch black.", 0.95, 0.3, 1.12),
    (ME, "Black means: she hates kids.", 0.95, 0.35, 1.12),
    (TEACH, "Whoever talks gets detention. Forever.", 0.95, 0.4, 1.0),
    (ME, "Then my baby sister crawled into class.", 1.05, 0.25, 1.12),
    (BABY, "Goo gaga.", 0.95, 0.3, 1.45),
    (ME, "One look... and her hair turned pink. For the first time in forty years.", 1.0, 0.4, 1.12),
    (ME, "Now she's our nanny.", 1.0, 0.25, 1.12),
    (ME, "And I get detention at home.", 1.0, 0.45, 1.12),
    (ME, "Comment what color YOUR hair would be.", 1.0, 0.2, 1.12),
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
