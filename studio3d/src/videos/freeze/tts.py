"""Free local multi-voice VO with Kokoro (kokoro-onnx).
Usage: python tts.py <model_dir> <out.wav> <out_dir_for_preview_lines>
Each line: (voice, text, speed, pause_after_s, pitch). pitch > 1 = resample up (kid voice):
generated at speed/pitch then sped back up, so duration stays ~the same and the voice is higher."""
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

DAD, MOM, TEACH, BULLY, BABY = "am_fenrir", "af_heart", "af_bella", "am_echo", "af_sky"
LINES = [
    (DAD, "My son freezes time... every time someone yells his name.", 1.0, 0.35, 1),
    (MOM, "LEO!", 0.95, 0.6, 1),
    (DAD, "The milk stops in mid-air. The dog stops mid-jump.", 1.08, 0.25, 1),
    (DAD, "And he eats the whole cake.", 1.0, 0.45, 1),
    (DAD, "At school, his teacher yelled,", 1.1, 0.1, 1),
    (TEACH, "LEO! Where is your test?", 1.05, 0.35, 1),
    (DAD, "So he copied the smartest kid in class.", 1.1, 0.4, 1),
    (DAD, "Then the bully yelled,", 1.1, 0.1, 1),
    (BULLY, "Yo, LEO!", 1.0, 0.35, 1),
    (DAD, "He tied his shoes together.", 1.05, 0.5, 1),
    (DAD, "Then we had a baby... and her first word was...", 1.05, 0.3, 1),
    (BABY, "LEO!", 1.0, 0.5, 1.45),
    (DAD, "She's been saying it for six hours.", 1.05, 0.4, 1),
    (DAD, "We haven't moved since Tuesday.", 1.0, 0.45, 1),
    (DAD, "Whatever you do... don't comment his name.", 1.0, 0.2, 1),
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
