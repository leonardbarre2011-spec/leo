"""Audio config for "My son gets STRONGER every time you say NO".  Run:  python3 src/videos/sleep/audio_config.py"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from audio_pipeline import run  # noqa: E402

U = "/root/.claude/uploads/72f2017c-3e05-5120-8070-fcdb14779307"
pick = lambda k: os.path.join(U, [f for f in os.listdir(U) if k in f][0])  # noqa: E731

cfg = {
    "voice": pick("14c6e760"),
    "work": "/tmp/claude-0/s/792050222446/scratchpad/v3",
    "out": os.path.join(ROOT, "..", "shorts", "my-son-gets-stronger"),
    "mix_out": os.path.join(ROOT, "public", "strong", "audio.mp3"),
    "words_json": os.path.join(HERE, "words.json"),
    "mouth_json": os.path.join(HERE, "mouth.json"),
    "sfx_files": {"boom": pick("ffc4a4a6"), "fahhh": pick("733c7637"), "woosh": pick("woosh"), "riser": pick("riser")},
    # (word right after the pause, occurrence, pause length in s)
    "pauses": [
        ("he", 4, 0.55),  # suspense before "He punched the moon" (riser)
        ("then", 0, 0.40),  # scene change (woosh)
        ("big", 0, 0.40),
        ("so", 0, 0.40),
        ("yesterday", 0, 0.35),
        ("and", 0, 0.45),  # after the fahhh
        ("comment", 0, 0.40),
    ],
    # (kind, word, occurrence, edge, gain dB, cut s)
    "sfx": [
        ("boom", "no", 0, "e", -6, 0.9),
        ("woosh", "lifted", 0, "s", -8, None),
        ("boom", "car", 0, "e", -6, 0.9),
        ("boom", "wall", 0, "s", -6, 1.0),
        ("woosh", "then", 0, "s", -8, None),
        ("riser", "punched", 0, "s", -3, 2.45),
        ("boom", "moon", 0, "s", -4, None),
        ("boom", "mistake", 0, "s", -6, 1.0),
        ("boom", "general", 1, "e", -7, 0.9),
        ("woosh", "so", 0, "s", -8, None),
        ("fahhh", "ponies", 0, "e", -7, None),
        ("riser", "drive", 0, "s", -4, 2.45),
        ("boom", "drive", 0, "e", -6, 0.9),
    ],
}

if __name__ == "__main__":
    run(cfg)
