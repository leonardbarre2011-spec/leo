"""Free local multi-voice VO with Kokoro (kokoro-onnx).
Usage: python tts.py <model_dir> <out.wav> <out_dir_for_preview_lines>
Each line: (voice, text, speed, pause_after_s, pitch). pitch > 1 = resample up (kid voice):
generated at speed/pitch then sped back up, so duration stays ~the same and the voice is higher."""
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

DAD, KID, TEACH, NEWS = "am_fenrir", "am_puck", "af_bella", "bm_george"
LINES = [
    (DAD, "My son grows a foot taller... every time he lies.", 1.0, 0.45, 1),
    (DAD, "Did you eat the cookies?", 1.05, 0.25, 1),
    (KID, "No.", 1.0, 0.5, 1.3),
    (DAD, "Did you brush your teeth?", 1.08, 0.25, 1),
    (KID, "Yes!", 1.0, 0.45, 1.3),
    (DAD, "By breakfast, his head was in the ceiling.", 1.1, 0.4, 1),
    (DAD, "At school, his teacher asked...", 1.1, 0.15, 1),
    (TEACH, "Where is your homework?", 1.05, 0.25, 1),
    (KID, "My dog ate it.", 1.0, 0.45, 1.3),
    (DAD, "The school doesn't have a roof anymore.", 1.08, 0.45, 1),
    (DAD, "Then the news showed up.", 1.1, 0.2, 1),
    (NEWS, "Young man... are you a giant?", 1.05, 0.35, 1),
    (KID, "No.", 0.9, 0.6, 1.3),
    (DAD, "Now he's taller than the clouds...", 1.0, 0.3, 1),
    (DAD, "and he STILL says he didn't eat the cookies.", 1.05, 0.2, 1),
]

model_dir, out = sys.argv[1], sys.argv[2]
k = Kokoro(f"{model_dir}/kokoro-v1.0.onnx", f"{model_dir}/voices-v1.0.bin")
parts, sr = [], 24000
for voice, text, speed, pause, pitch in LINES:
    a, sr = k.create(text, voice=voice, speed=speed / pitch, lang="en-us")
    if pitch != 1:
        n = int(len(a) / pitch)
        a = np.interp(np.linspace(0, len(a) - 1, n), np.arange(len(a)), a).astype(np.float32)
    # small level match between voices
    a = a / (np.sqrt(np.mean(a**2)) + 1e-9) * 0.08
    parts += [a, np.zeros(int(pause * sr), dtype=np.float32)]
full = np.concatenate(parts)
full = full / max(1.0, np.abs(full).max() / 0.95)
sf.write(out, full, sr)
print(out, len(full) / sr)
