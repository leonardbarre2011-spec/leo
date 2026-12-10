"""Audio config for "In this world crowns (VO: Kokoro am_fenrir, free local TTS)".  Run:  python3 src/videos/sleep/audio_config.py"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from audio_pipeline import run  # noqa: E402

U = "/root/.claude/uploads/72f2017c-3e05-5120-8070-fcdb14779307"
pick = lambda k: os.path.join(U, [f for f in os.listdir(U) if k in f][0])  # noqa: E731

cfg = {
    "voice": os.path.join(ROOT, "..", "shorts", "in-this-world-crowns", "VO_brute_kokoro.wav"),
    "work": "/tmp/claude-0/s/792050222446/scratchpad/v16",
    "out": os.path.join(ROOT, "..", "shorts", "in-this-world-crowns"),
    "mix_out": os.path.join(ROOT, "public", "crown", "audio.mp3"),
    "words_json": os.path.join(HERE, "words.json"),
    "mouth_json": os.path.join(HERE, "mouth.json"),
    "sfx_files": {"boom": pick("ffc4a4a6"), "fahhh": pick("733c7637"), "woosh": pick("woosh"), "riser": pick("riser")},
    # (word right after the pause, occurrence, pause length in s)
    "pauses": [
        ("dad", 0, 0.35),
        ("i'm", 0, 0.2),
        ("no", 0, 0.5),
        ("mom", 0, 0.5),
        ("crown", 2, 0.3),
        ("at", 0, 0.5),
        ("no", 1, 0.3),
        ("the", 3, 0.5),
        ("golden", 0, 0.3),
        ("then", 0, 0.5),
        ("i", 0, 0.3),
        ("twenty", 0, 0.5),
        ("on", 0, 0.3),
        ("then", 1, 0.5),
        ("goo", 0, 0.25),
        ("that", 0, 0.3),
        ("every", 0, 0.45),
        ("and", 0, 0.3),
        ("now", 0, 0.5),
        ("the", 7, 0.1),
        ("and", 1, 0.15),
        ("comment", 0, 0.5),
    ],
    "from_lines": True,
    "sfx": [
        ("fahhh", "crown", 1, "s", -7, None),
        ("boom", "crown", 2, "s", -5, None),
        ("woosh", "at", 0, "s", -9, None),
        ("boom", "golden", 0, "s", -5, None),
        ("woosh", "then", 0, "s", -9, None),
        ("boom", "twenty", 0, "s", -4, None),
        ("woosh", "then", 1, "s", -9, None),
        ("riser", "kneel", 0, "s", -5, 1.6),
        ("boom", "kneel", 0, "s", -3, None),
        ("boom", "landed", 0, "s", -3, None),
        ("boom", "city", 0, "s", -5, None),
    ],
}

if __name__ == "__main__":
    run(cfg)



