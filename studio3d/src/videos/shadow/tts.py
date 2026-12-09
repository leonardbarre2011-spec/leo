"""Free local multi-voice VO with Kokoro (kokoro-onnx).
Usage: python tts.py <model_dir> <out.wav>
Each line: (voice, text, speed, pause_after_s, pitch). pitch > 1 = resample up (kid voice)."""
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro


ME, BABY, NEW = "am_puck", "af_sky", "am_echo"

LINES = [
    (ME, "In this world, your shadow shows who you really are.", 1.0, 0.35, 1.12),
    (ME, "My baby sister's shadow is a dragon.", 1.0, 0.3, 1.12),
    (BABY, "Goo gaga.", 0.95, 0.25, 1.45),
    (ME, "That means: bow down.", 0.95, 0.4, 1.12),
    (ME, "My dad's shadow is a tiny bunny.", 1.0, 0.25, 1.12),
    (ME, "Mom married him anyway.", 1.0, 0.45, 1.12),
    (ME, "Then a new kid came to school.", 1.05, 0.2, 1.12),
    (ME, "Perfect hair. Perfect smile. Everyone loved him.", 1.05, 0.25, 1.12),
    (ME, "But he never, ever stood in the light.", 0.95, 0.4, 1.12),
    (ME, "Today, the teacher opened the blinds.", 1.0, 0.5, 1.12),
    (ME, "His shadow was stealing everyone's lunch money.", 1.0, 0.3, 1.12),
    (ME, "The whole class turned around.", 1.05, 0.25, 1.12),
    (NEW, "It's... a cloud?", 0.95, 0.4, 1.15),
    (ME, "Then my baby sister crawled into class.", 1.05, 0.25, 1.12),
    (BABY, "Goo gaga.", 0.95, 0.25, 1.45),
    (ME, "That means: my turn.", 0.95, 0.45, 1.12),
    (ME, "Her shadow ate his shadow. In one bite.", 1.0, 0.45, 1.12),
    (ME, "Now he has no shadow at all...", 1.0, 0.2, 1.12),
    (ME, "and he gave everyone their money back. Twice.", 1.0, 0.45, 1.12),
    (ME, "Comment what YOUR shadow would be.", 1.0, 0.2, 1.12),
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
