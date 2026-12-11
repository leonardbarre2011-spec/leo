"""Free local multi-voice VO with Kokoro (kokoro-onnx).
Usage: python tts.py <model_dir> <out.wav>
Each line: (voice, text, speed, pause_after_s, pitch). pitch > 1 = resample up (kid voice)."""
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro


NAR, MAX, TY, DAD, MOM, TEACH = "am_fenrir", "am_puck", "am_liam", "am_michael", "af_heart", "bf_emma"

LINES = [
    (NAR, "In this world, every lie you tell takes one year off your life.", 1.0, 0.3, 1.0),
    (NAR, "And every hard truth... gives one back.", 0.95, 0.5, 1.0),
    (NAR, "Max was twelve, and he had never told a single lie.", 1.0, 0.25, 1.0),
    (NAR, "A hundred and forty years left.", 1.0, 0.5, 1.0),
    (NAR, "His parents? Not so much.", 1.0, 0.35, 1.0),
    (DAD, "I love your cooking, honey.", 0.95, 0.4, 1.0),
    (MOM, "I'm five minutes away!", 1.0, 0.4, 1.0),
    (NAR, "By Friday, Dad's hair was completely gray.", 1.0, 0.55, 1.0),
    (NAR, "At school, there was Tyler. The biggest liar in town.", 1.0, 0.3, 1.0),
    (TY, "My dad is an astronaut. I can lift a car. I did my homework.", 1.08, 0.4, 1.15),
    (NAR, "Tyler was twelve... but he looked eighty.", 1.0, 0.55, 1.0),
    (NAR, "Then one day, the teacher's laptop was smashed.", 1.0, 0.3, 1.0),
    (TEACH, "Who did this?!", 1.0, 0.4, 1.0),
    (NAR, "Everyone knew it was Tyler.", 0.95, 0.4, 1.0),
    (TY, "It was Max.", 0.95, 0.5, 1.15),
    (NAR, "Five years. Gone.", 0.95, 0.5, 1.0),
    (NAR, "Max could have lied back. It would have been easy.", 1.0, 0.3, 1.0),
    (NAR, "But he looked at Tyler... and saw how scared he was.", 0.95, 0.35, 1.0),
    (MAX, "Tyler. You don't have to do this.", 0.95, 0.45, 1.12),
    (TY, "It was me. I broke it. I'm sorry.", 0.9, 0.5, 1.15),
    (NAR, "And for the first time in his life... Tyler got younger.", 0.95, 0.5, 1.0),
    (NAR, "Now Tyler tells the truth every single day.", 1.0, 0.3, 1.0),
    (TY, "Honestly? Your haircut is terrible.", 1.0, 0.45, 1.15),
    (NAR, "And Dad? Dad's still working on it.", 1.0, 0.3, 1.0),
    (DAD, "I love your cooking, honey.", 0.95, 0.5, 1.0),
    (NAR, "Would you survive in this world? Comment below.", 1.0, 0.2, 1.0),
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
