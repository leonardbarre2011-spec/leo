"""Free local multi-voice VO with Kokoro (kokoro-onnx).
Usage: python tts.py <model_dir> <out.wav>
Each line: (voice, text, speed, pause_after_s, pitch). pitch > 1 = resample up (kid voice)."""
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro


ME, LIL, MOMV, DADV, BULLY, PRIN = "am_puck", "am_liam", "af_heart", "am_michael", "am_onyx", "bm_george"

LINES = [
    (ME, "My little brother can copy ANY voice.", 1.0, 0.3, 1.12),
    (LIL, "Watch this.", 1.0, 0.3, 1.3),
    (MOMV, "Hi, my son is very sick today. No school.", 1.0, 0.35, 1.0),
    (ME, "The school believed him.", 1.0, 0.4, 1.12),
    (DADV, "Hello? One hundred pizzas, please.", 1.0, 0.4, 1.0),
    (DADV, "WHO ORDERED ALL THIS?!", 1.05, 0.45, 1.0),
    (ME, "Then a bully stole my lunch.", 1.05, 0.2, 1.12),
    (BULLY, "What are you gonna do? Cry?", 1.0, 0.35, 1.0),
    (ME, "So my brother grabbed the school intercom.", 1.05, 0.3, 1.12),
    (PRIN, "Attention. The bully must give everyone his lunch money. Forever.", 0.95, 0.4, 1.0),
    (BULLY, "Here... take it all...", 0.9, 0.45, 1.05),
    (ME, "But then our baby sister learned it too.", 1.0, 0.3, 1.12),
    (DADV, "Goo gaga. You're grounded.", 0.95, 0.4, 1.0),
    (ME, "Now nobody knows who's real.", 1.0, 0.4, 1.12),
    (ME, "Comment whose voice YOU would copy.", 1.0, 0.2, 1.12),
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
