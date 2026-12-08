"""Free local VO with Kokoro (kokoro-onnx). Usage: python tts.py <model_dir> <out.wav>
Each line: (text, speed, pause_after_s). Kokoro has no emotion tags, so emphasis comes
from punctuation, speed and the pauses."""
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

LINES = [
    ("Everything my son draws... becomes REAL.", 1.0, 0.45),
    ("When he was four, he drew a puppy.", 1.08, 0.3),
    ("Now we have a puppy.", 1.0, 0.4),
    ("Then he drew a cookie the size of a car.", 1.1, 0.2),
    ("We ate it for a month.", 1.05, 0.45),
    ("In art class, he drew a T-Rex.", 1.05, 0.35),
    ("School got cancelled. Forever.", 1.0, 0.45),
    ("The teacher told him to erase it...", 1.08, 0.3),
    ("so he erased the teacher.", 1.0, 0.35),
    ("She's fine. She lives in the sketchbook now.", 1.08, 0.45),
    ("The bank caught him drawing money.", 1.1, 0.2),
    ("So he drew a jet, and flew to Hawaii.", 1.1, 0.45),
    ("Last night, I told him: no more drawing.", 1.05, 0.35),
    ("So he drew a new dad.", 0.95, 0.5),
    ("He's taller than me... and honestly, he's a better cook.", 1.02, 0.5),
    ("Comment what YOU would draw!", 1.05, 0.2),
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
