"""Audio config for "In this world everyone has a price tag (VO: Kokoro am_fenrir, free local TTS)".  Run:  python3 src/videos/sleep/audio_config.py"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from audio_pipeline import run  # noqa: E402

U = "/root/.claude/uploads/72f2017c-3e05-5120-8070-fcdb14779307"
pick = lambda k: os.path.join(U, [f for f in os.listdir(U) if k in f][0])  # noqa: E731

cfg = {
    "voice": os.path.join(ROOT, "..", "shorts", "in-this-world-price-tags", "VO_brute_kokoro.wav"),
    "work": "/tmp/claude-0/s/792050222446/scratchpad/v11",
    "out": os.path.join(ROOT, "..", "shorts", "in-this-world-price-tags"),
    "mix_out": os.path.join(ROOT, "public", "price", "audio.mp3"),
    "words_json": os.path.join(HERE, "words.json"),
    "mouth_json": os.path.join(HERE, "mouth.json"),
    "sfx_files": {"boom": pick("ffc4a4a6"), "fahhh": pick("733c7637"), "woosh": pick("woosh"), "riser": pick("riser")},
    # (word right after the pause, occurrence, pause length in s)
    "pauses": [
        ("my", 0, 0.3),
        ("my", 1, 0.3),
        ("it", 0, 0.15),
        ("my", 2, 0.4),
        ("goo", 0, 0.2),
        ("that", 0, 0.25),
        ("then", 0, 0.5),
        ("one", 0, 0.25),
        ("but", 0, 0.45),
        ("and", 0, 0.25),
        ("a", 2, 0.3),
        ("a", 3, 0.2),
        ("ninety", 0, 0.3),
        ("no", 0, 0.2),
        ("then", 2, 0.5),
        ("and", 1, 0.2),
        ("now", 0, 0.5),
        ("comment", 0, 0.5),
    ],
    "from_lines": True,
    "sfx": [
        ("boom", "priceless", 0, "s", -6, 1.0),
        ("woosh", "then", 0, "s", -9, None),
        ("boom", "billion", 0, "s", -4, None),
        ("boom", "pushed", 0, "s", -5, None),
        ("riser", "started", 0, "s", -5, 2.45),
        ("fahhh", "cents", 0, "e", -7, None),
        ("woosh", "then", 2, "s", -9, None),
        ("boom", "him", 0, "s", -3, None),
    ],
}

if __name__ == "__main__":
    run(cfg)



