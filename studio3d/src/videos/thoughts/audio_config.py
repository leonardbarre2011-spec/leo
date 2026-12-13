"""Audio config for "In this world thoughts float (Part 1) (VO: Kokoro am_fenrir, free local TTS)".  Run:  python3 src/videos/sleep/audio_config.py"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from audio_pipeline import run  # noqa: E402

U = "/root/.claude/uploads/72f2017c-3e05-5120-8070-fcdb14779307"
pick = lambda k: os.path.join(U, [f for f in os.listdir(U) if k in f][0])  # noqa: E731

cfg = {
    "voice": os.path.join(ROOT, "..", "shorts", "in-this-world-thoughts-part-1", "VO_brute_kokoro.wav"),
    "work": "/tmp/claude-0/s/792050222446/scratchpad/v19",
    "out": os.path.join(ROOT, "..", "shorts", "in-this-world-thoughts-part-1"),
    "mix_out": os.path.join(ROOT, "public", "thoughts", "audio.mp3"),
    "words_json": os.path.join(HERE, "words.json"),
    "mouth_json": os.path.join(HERE, "mouth.json"),
    "sfx_files": {"boom": pick("ffc4a4a6"), "fahhh": pick("733c7637"), "woosh": pick("woosh"), "riser": pick("riser")},
    # (word right after the pause, occurrence, pause length in s)
    "pauses": [
        ("so", 0, 0.3),
        ("do", 0, 0.45),
        ("i", 0, 0.35),
        ("my", 1, 1.5),
        ("goo", 0, 0.35),
        ("at", 0, 1.2),
        ("i", 1, 1.3),
        ("then", 0, 1.2),
        ("and", 0, 0.4),
        ("there", 0, 0.6),
        ("no", 0, 0.6),
        ("she", 0, 0.5),
        ("and", 1, 0.3),
        ("don't", 0, 0.6),
        ("who's", 0, 0.4),
        ("she", 1, 0.5),
        ("and", 2, 0.4),
        ("part", 0, 1.6),
    ],
    "from_lines": True,
    "sfx": [
        ("boom", "head", 0, "s", -6, None),
        ("fahhh", "honey", 0, "e", -7, None),
        ("woosh", "at", 0, "s", -9, None),
        ("woosh", "then", 0, "s", -9, None),
        ("boom", "nothing", 0, "s", -4, None),
        ("boom", "disappeared", 0, "s", -4, None),
        ("riser", "changed", 0, "s", -6, 2.4),
        ("boom", "changed", 0, "s", -3, None),
        ("boom", "follow", 0, "s", -8, None),
    ],
}

if __name__ == "__main__":
    run(cfg)



