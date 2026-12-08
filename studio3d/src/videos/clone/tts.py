"""Free local VO with Kokoro (kokoro-onnx). Usage: python tts.py <model_dir> <out.wav> [voice]
Each line: (text, speed, pause_after_s)."""
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

LINES = [
    ("Every time my son sneezes... he clones himself.", 1.0, 0.45),
    ("One sneeze. Two sons.", 1.0, 0.4),
    ("Then allergy season hit.", 1.05, 0.35),
    ("Now we have forty-seven.", 1.0, 0.45),
    ("They emptied the fridge in eight seconds.", 1.1, 0.35),
    ("So we sent them all to school.", 1.1, 0.25),
    ("Same face. Same name. Same desk.", 1.05, 0.3),
    ("Every single one got an A plus.", 1.05, 0.3),
    ("The teacher quit.", 0.95, 0.5),
    ("Then grandma came over... with flowers.", 1.0, 0.35),
    ("Ah... ah... ACHOO!", 1.0, 0.45),
    ("Now there are three hundred.", 0.95, 0.5),
    ("Comment if I should buy a bigger house!", 1.05, 0.2),
]
model_dir, out = sys.argv[1], sys.argv[2]
voice = sys.argv[3] if len(sys.argv) > 3 else "am_michael"
k = Kokoro(f"{model_dir}/kokoro-v1.0.onnx", f"{model_dir}/voices-v1.0.bin")
parts, sr = [], 24000
for text, speed, pause in LINES:
    a, sr = k.create(text, voice=voice, speed=speed, lang="en-us")
    parts += [a, np.zeros(int(pause * sr), dtype=a.dtype)]
sf.write(out, np.concatenate(parts), sr)
print(out, len(np.concatenate(parts)) / sr)
