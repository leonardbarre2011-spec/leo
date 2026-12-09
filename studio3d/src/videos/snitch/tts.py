"""Free local multi-voice VO with Kokoro (kokoro-onnx).
Usage: python tts.py <model_dir> <out.wav> <out_dir_for_preview_lines>
Each line: (voice, text, speed, pause_after_s, pitch). pitch > 1 = resample up (kid voice):
generated at speed/pitch then sped back up, so duration stays ~the same and the voice is higher."""
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

DAD, DOG, CAT, PARROT, PIGEON = "am_fenrir", "am_onyx", "af_nicole", "am_puck", "bm_lewis"
LINES = [
    (DAD, "My son can talk to animals.", 1.0, 0.3, 1),
    (DAD, "Problem is... they ALL snitch.", 0.95, 0.5, 1),
    (DOG, "He ate your sandwich.", 1.0, 0.4, 1.12),
    (CAT, "He skipped school. Twice.", 0.95, 0.4, 1.05),
    (PARROT, "He has a girlfriend! He has a girlfriend!", 1.1, 0.45, 1.45),
    (DAD, "So he made a deal with the pigeons.", 1.08, 0.3, 1),
    (DAD, "Total silence. For one week.", 1.0, 0.4, 1),
    (DAD, "Then they sent me a video.", 1.05, 0.3, 1),
    (PIGEON, "Coo... you need to see this.", 0.95, 0.45, 0.9),
    (DAD, "He taught the squirrels to drive my car.", 1.05, 0.5, 1),
    (DAD, "Now I pay the pigeons... in bread.", 1.0, 0.45, 1),
    (DAD, "Comment which animal would snitch on YOU.", 1.05, 0.2, 1),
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
