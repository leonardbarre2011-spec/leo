"""Audio config for "Everything my son DRAWS becomes real (VO: Kokoro am_fenrir, free local TTS)".  Run:  python3 src/videos/sleep/audio_config.py"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from audio_pipeline import run  # noqa: E402

U = "/root/.claude/uploads/72f2017c-3e05-5120-8070-fcdb14779307"
pick = lambda k: os.path.join(U, [f for f in os.listdir(U) if k in f][0])  # noqa: E731

cfg = {
    "voice": os.path.join(ROOT, "..", "shorts", "my-son-draws-real", "VO_brute_kokoro.wav"),
    "work": "/tmp/claude-0/s/792050222446/scratchpad/v4",
    "out": os.path.join(ROOT, "..", "shorts", "my-son-draws-real"),
    "mix_out": os.path.join(ROOT, "public", "draw", "audio.mp3"),
    "words_json": os.path.join(HERE, "words.json"),
    "mouth_json": os.path.join(HERE, "mouth.json"),
    "sfx_files": {"boom": pick("ffc4a4a6"), "fahhh": pick("733c7637"), "woosh": pick("woosh"), "riser": pick("riser")},
    # (word right after the pause, occurrence, pause length in s)
    "pauses": [
        ("when", 0, 0.40),  # after the hook boom
        ("now", 0, 0.35),  # puppy reveal (woosh)
        ("school", 0, 0.55),  # riser -> T-Rex hit
        ("so", 0, 0.40),  # "...so he erased the teacher"
        ("she's", 0, 0.40),
        ("so", 2, 0.60),  # riser before "he drew a new dad"
        ("he's", 0, 0.45),
        ("comment", 0, 0.40),
    ],
    # (kind, word, occurrence, edge, gain dB, cut s)
    "sfx": [
        ("boom", "real", 0, "e", -6, 0.9),
        ("woosh", "now", 0, "s", -8, None),
        ("boom", "car", 0, "e", -6, 0.9),
        ("riser", "school", 0, "s", -3, 2.45),
        ("boom", "school", 0, "s", -4, None),
        ("boom", "teacher", 1, "e", -6, 1.0),
        ("woosh", "flew", 0, "s", -8, None),
        ("riser", "dad", 0, "e", -3, 2.45),
        ("boom", "dad", 0, "e", -5, None),
        ("fahhh", "cook", 0, "e", -7, None),
    ],
}

if __name__ == "__main__":
    run(cfg)
