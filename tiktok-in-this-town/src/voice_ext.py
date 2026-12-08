"""Use an external voice recording (e.g. ElevenLabs) instead of the TTS voice.
Usage: python3 src/voice_ext.py EP path/to/audio.mp3
Decodes the audio to build/EP/voice.wav and aligns every script word with faster-whisper,
writing build/EP/words.json in the same format as voice.py (so tw(line, word) keeps working)."""
import json, os, re, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel

EP, SRC = sys.argv[1], sys.argv[2]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = os.path.join(ROOT, "build", EP); os.makedirs(B, exist_ok=True)
lines = [re.sub(r"\{[^}]*\}", "", l).strip() for l in open(os.path.join(ROOT, "src", "episodes", EP, "script.txt")) if l.strip()]
lines = [re.sub(r"\s+", " ", l) for l in lines]
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", SRC, "-af", "apad=pad_dur=0.4", "-ar", "192000", "-ac", "1", os.path.join(B, "voice.wav")], check=True)
pcm = subprocess.check_output(["ffmpeg", "-loglevel", "error", "-i", SRC, "-ar", "16000", "-ac", "1", "-f", "f32le", "-"])
audio = np.frombuffer(pcm, dtype=np.float32)
segs, _ = WhisperModel("small.en", device="cpu", compute_type="int8").transcribe(audio, word_timestamps=True, beam_size=5)
heard = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
script = [(li, w) for li, l in enumerate(lines) for w in l.split()]
# monotonic greedy match of script words onto heard words (tolerates small transcription differences)
out, j = [], 0
for k, (li, w) in enumerate(script):
    best = None
    for jj in range(j, min(j + 4, len(heard))):
        if norm(heard[jj][0]) == norm(w) or (norm(w)[:4] and norm(heard[jj][0]).startswith(norm(w)[:4])): best = jj; break
    if best is None: best = min(j, len(heard) - 1)
    hw = heard[best]; out.append({"w": w.strip('.,!?"\''), "t0": float(hw[1]), "t1": float(hw[2]), "line": li}); j = best + 1
for a, b in zip(out, out[1:]):
    if b["t0"] < a["t0"]: b["t0"] = a["t0"] + 0.05
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", os.path.join(B, "voice.wav")]))
json.dump({"duration": dur, "lines": lines, "words": out}, open(os.path.join(B, "words.json"), "w"), indent=1)
print(f"duration {dur:.1f}s, {len(out)} script words, {len(heard)} heard")
