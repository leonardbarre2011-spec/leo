"""Audio config for "In this world your hair glows your mood (VO: Kokoro am_fenrir, free local TTS)".  Run:  python3 src/videos/sleep/audio_config.py"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from audio_pipeline import run  # noqa: E402

U = "/root/.claude/uploads/72f2017c-3e05-5120-8070-fcdb14779307"
pick = lambda k: os.path.join(U, [f for f in os.listdir(U) if k in f][0])  # noqa: E731

cfg = {
    "voice": os.path.join(ROOT, "..", "shorts", "in-this-world-mood-hair", "VO_brute_kokoro.wav"),
    "work": "/tmp/claude-0/s/792050222446/scratchpad/v12",
    "out": os.path.join(ROOT, "..", "shorts", "in-this-world-mood-hair"),
    "mix_out": os.path.join(ROOT, "public", "mood", "audio.mp3"),
    "words_json": os.path.join(HERE, "words.json"),
    "mouth_json": os.path.join(HERE, "mouth.json"),
    "sfx_files": {"boom": pick("ffc4a4a6"), "fahhh": pick("733c7637"), "woosh": pick("woosh"), "riser": pick("riser")},
    # (word right after the pause, occurrence, pause length in s)
    "pauses": [
        ("dad", 0, 0.3),
        ("red", 0, 0.1),
        ("mom", 0, 0.35),
        ("pink", 0, 0.15),
        ("my", 1, 0.4),
        ("goo", 0, 0.2),
        ("that", 0, 0.25),
        ("then", 0, 0.5),
        ("good", 0, 0.2),
        ("but", 0, 0.4),
        ("black", 1, 0.3),
        ("whoever", 0, 0.3),
        ("then", 1, 0.5),
        ("goo", 1, 0.2),
        ("one", 0, 0.35),
        ("and", 0, 0.25),
        ("for", 0, 0.2),
        ("now", 0, 0.5),
        ("and", 1, 0.25),
        ("comment", 0, 0.5),
    ],
    "from_lines": True,
    "sfx": [
        ("boom", "red", 0, "s", -5, None),
        ("boom", "gold", 0, "s", -6, 1.0),
        ("woosh", "then", 0, "s", -9, None),
        ("riser", "black", 0, "s", -5, 2.45),
        ("boom", "black", 0, "e", -3, None),
        ("boom", "forever", 0, "s", -5, None),
        ("woosh", "then", 1, "s", -9, None),
        ("boom", "pink", 1, "s", -3, None),
        ("fahhh", "home", 0, "e", -7, None),
    ],
}

if __name__ == "__main__":
    run(cfg)



