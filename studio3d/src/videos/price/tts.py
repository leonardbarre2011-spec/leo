"""Free local multi-voice VO with Kokoro (kokoro-onnx).
Usage: python tts.py <model_dir> <out.wav>
Each line: (voice, text, speed, pause_after_s, pitch). pitch > 1 = resample up (kid voice)."""
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro


ME, BABY, RICH, DAD = "am_puck", "af_sky", "am_echo", "am_michael"

LINES = [
    (ME, "In this world, everyone has a price tag over their head.", 1.0, 0.35, 1.12),
    (ME, "My mom is worth a million dollars.", 1.0, 0.3, 1.12),
    (ME, "My dad? Three dollars.", 1.0, 0.25, 1.12),
    (DAD, "It was on sale!", 1.0, 0.4, 1.0),
    (ME, "My baby sister's tag just says: priceless.", 1.0, 0.25, 1.12),
    (BABY, "Goo gaga.", 0.95, 0.25, 1.45),
    (ME, "That means: pay me.", 0.95, 0.45, 1.12),
    (ME, "Then the richest kid in school showed up.", 1.05, 0.2, 1.12),
    (RICH, "One BILLION dollars. Bow down, peasants.", 1.0, 0.4, 1.15),
    (ME, "But then he pushed the lunch lady.", 1.0, 0.4, 1.12),
    (ME, "And his tag started dropping.", 1.0, 0.3, 1.12),
    (ME, "A million... a thousand... ninety nine cents.", 1.0, 0.25, 1.12),
    (RICH, "No, no, NO!", 1.0, 0.45, 1.15),
    (ME, "Then my baby sister crawled over... and bought him.", 1.05, 0.4, 1.12),
    (ME, "Now he changes her diapers. Every. Single. Day.", 1.0, 0.45, 1.12),
    (ME, "Comment what YOUR price tag would be.", 1.0, 0.2, 1.12),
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
