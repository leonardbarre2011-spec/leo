"""Free, expressive voice-over with Chatterbox (Resemble AI, MIT licence) — an ElevenLabs-style alternative.

Setup once (CPU is fine, ~1.5 min for a 20 s script):
    python3 -m venv .cbx && .cbx/bin/pip install chatterbox-tts "setuptools<81"
Usage:
    .cbx/bin/python src/voice_chatterbox.py EP [seed] [exaggeration] [ref.wav]
      -> build/EP/cbx_raw.wav  (then: python3 src/voice_ext.py EP build/EP/cbx_raw.wav && python3 src/mouth.py EP)
exaggeration: 0.5 = neutral, 0.7-0.9 = lively/dramatic. ref.wav (optional, ~10 s of a voice you have the rights to)
clones that voice. Check the take with faster-whisper: a different seed fixes a stray word or a cut-off line.
Chatterbox adds an inaudible watermark to its output (kept on purpose).
"""
import sys, torch, torchaudio
from chatterbox.tts import ChatterboxTTS

ep = sys.argv[1]
seed = int(sys.argv[2]) if len(sys.argv) > 2 else 11
exa = float(sys.argv[3]) if len(sys.argv) > 3 else 0.75
ref = sys.argv[4] if len(sys.argv) > 4 else None
lines = [l.strip() for l in open(f"src/episodes/{ep}/script.txt") if l.strip()]
m = ChatterboxTTS.from_pretrained(device="cuda" if torch.cuda.is_available() else "cpu")
torch.manual_seed(seed)
out = []
for i, l in enumerate(lines):
    w = m.generate(l, audio_prompt_path=ref, exaggeration=exa, cfg_weight=0.35, temperature=0.8)
    out += [w, torch.zeros(1, int(m.sr * 0.12))]
    print(f"line {i}: {w.shape[1] / m.sr:.2f}s", flush=True)
torchaudio.save(f"build/{ep}/cbx_raw.wav", torch.cat(out, 1), m.sr)
