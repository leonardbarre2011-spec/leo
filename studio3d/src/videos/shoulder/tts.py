"""Free local multi-voice VO with Kokoro (kokoro-onnx).
Usage: python tts.py <model_dir> <out.wav>
Each line: (voice, text, speed, pause_after_s, pitch). pitch > 1 = resample up (kid voice)."""
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro


NAR, MAX, KID, GPA = "am_fenrir", "am_puck", "am_liam", "bm_george"

LINES = [
    (NAR, "In this world, when you cry... the shoulder of the person who loves you most gets wet.", 0.95, 0.6, 1.0),
    (NAR, "A baby cries in the night. Her mom's shoulder gets soaked.", 1.0, 0.5, 1.0),
    (NAR, "Dad cried when his team lost. Mom checked her shoulder.", 1.0, 0.3, 1.0),
    (NAR, "Dry.", 1.0, 0.4, 1.0),
    (NAR, "The dog was soaking wet.", 1.0, 0.8, 1.0),
    (NAR, "And then there was Max. Twelve years old.", 1.0, 0.4, 1.0),
    (NAR, "Every Sunday, at seven o'clock sharp, his shoulder got soaked.", 1.0, 0.4, 1.0),
    (NAR, "Somewhere, someone was crying. And nobody in the world loved them more than Max.", 0.95, 0.6, 1.0),
    (NAR, "His friends were sure it was Lily.", 1.0, 0.3, 1.0),
    (KID, "Max has a secret girlfriend!", 1.05, 0.4, 1.15),
    (NAR, "But Lily never cried. Not once.", 1.0, 0.7, 1.0),
    (NAR, "Then one Sunday, at seven, Max remembered something.", 0.95, 0.4, 1.0),
    (NAR, "Sunday at seven... was when he used to call Grandpa.", 0.92, 0.5, 1.0),
    (NAR, "He hadn't called in three months.", 0.9, 0.7, 1.0),
    (NAR, "He ran all the way there.", 1.0, 0.5, 1.0),
    (NAR, "Grandpa was sitting by the window. Two cups of cocoa. One was cold.", 0.92, 0.6, 1.0),
    (GPA, "I thought you forgot about me.", 0.82, 0.6, 1.0),
    (MAX, "I'm sorry, Grandpa. I'm here now.", 0.92, 0.6, 1.12),
    (NAR, "That night, Max's shoulder got wet one more time.", 0.95, 0.4, 1.0),
    (NAR, "But this time... Grandpa was smiling.", 0.9, 0.8, 1.0),
    (NAR, "Now Max calls every Sunday. Seven o'clock sharp.", 1.0, 0.6, 1.0),
    (NAR, "Whose shoulder would get wet for you? Comment below.", 1.0, 0.3, 1.0),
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
