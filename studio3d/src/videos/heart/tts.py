"""Free local multi-voice VO with Kokoro (kokoro-onnx).
Usage: python tts.py <model_dir> <out.wav>
Each line: (voice, text, speed, pause_after_s, pitch). pitch > 1 = resample up (kid voice)."""
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro


ME, BABY, BULLY, TEACH = "am_puck", "af_sky", "am_onyx", "am_adam"

LINES = [
    (ME, "In this world, your heart glows when you're in love.", 1.0, 0.35, 1.12),
    (ME, "When Dad looks at Mom? Bright pink.", 1.0, 0.35, 1.12),
    (ME, "When Mom looks at Dad?", 1.0, 0.5, 1.12),
    (ME, "Nothing.", 0.9, 0.4, 1.12),
    (ME, "When she looks at pizza? Fireworks.", 1.0, 0.45, 1.12),
    (ME, "At school, you can't hide it.", 1.0, 0.25, 1.12),
    (ME, "My crush walked in... and my heart lit up the whole room.", 1.0, 0.3, 1.12),
    (BULLY, "Ha! Loser!", 1.0, 0.45, 1.0),
    (ME, "Then the new teacher walked in.", 1.05, 0.25, 1.12),
    (ME, "And the bully's heart glowed so bright...", 1.0, 0.15, 1.12),
    (ME, "it set off the fire alarm.", 1.0, 0.45, 1.12),
    (ME, "My baby sister saw everything.", 1.0, 0.25, 1.12),
    (BABY, "Goo gaga.", 0.95, 0.25, 1.45),
    (ME, "That means: blackmail.", 0.95, 0.4, 1.12),
    (ME, "Now he does my homework. Every. Single. Day.", 1.0, 0.45, 1.12),
    (ME, "Comment who makes YOUR heart glow.", 1.0, 0.2, 1.12),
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
