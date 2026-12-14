"""Audio config for "In this world thoughts float (Part 2) (VO: Kokoro am_fenrir, free local TTS)".  Run:  python3 src/videos/sleep/audio_config.py"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from audio_pipeline import run  # noqa: E402

U = "/root/.claude/uploads/72f2017c-3e05-5120-8070-fcdb14779307"
pick = lambda k: os.path.join(U, [f for f in os.listdir(U) if k in f][0])  # noqa: E731

cfg = {
    "voice": os.path.join(ROOT, "..", "shorts", "in-this-world-thoughts-part-2", "VO_brute_kokoro.wav"),
    "work": "/tmp/claude-0/s/792050222446/scratchpad/v21",
    "out": os.path.join(ROOT, "..", "shorts", "in-this-world-thoughts-part-2"),
    "mix_out": os.path.join(ROOT, "public", "thoughts2", "audio.mp3"),
    "words_json": os.path.join(HERE, "words.json"),
    "mouth_json": os.path.join(HERE, "mouth.json"),
    "sfx_files": {"boom": pick("ffc4a4a6"), "fahhh": pick("733c7637"), "woosh": pick("woosh"), "riser": pick("riser")},
    # (word right after the pause, occurrence, pause length in s)
    "pauses": [
        ("and", 0, 0.4),
        ("nova", 0, 0.4),
        ("run", 0, 0.35),
        ("we", 0, 0.35),
        ("and", 1, 0.3),
        ("we", 1, 0.6),
        ("they're", 0, 0.35),
        ("then", 0, 0.35),
        ("because", 0, 0.35),
        ("then", 1, 0.9),
        ("it", 1, 0.45),
        ("then", 2, 0.9),
        ("you", 1, 0.3),
        ("and", 2, 0.5),
        ("the", 4, 0.7),
        ("your", 1, 1.4),
        ("part", 1, 1.4),
    ],
    "from_lines": True,
    "sfx": [
        ("boom", "found", 0, "s", -4, None),
        ("woosh", "we", 0, "s", -8, None),
        ("boom", "red", 0, "s", -4, None),
        ("boom", "one", 0, "s", -4, None),
        ("boom", "her", 0, "s", -3, None),
        ("riser", "filled", 0, "s", -6, 2.4),
        ("boom", "filled", 0, "s", -3, None),
        ("fahhh", "did", 0, "e", -7, None),
        ("boom", "boss", 0, "s", -5, None),
        ("boom", "follow", 0, "s", -8, None),
    ],
}

if __name__ == "__main__":
    run(cfg)



