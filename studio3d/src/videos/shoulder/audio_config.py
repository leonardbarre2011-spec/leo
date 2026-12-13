"""Audio config for "In this world wet shoulder (VO: Kokoro am_fenrir, free local TTS)".  Run:  python3 src/videos/sleep/audio_config.py"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from audio_pipeline import run  # noqa: E402

U = "/root/.claude/uploads/72f2017c-3e05-5120-8070-fcdb14779307"
pick = lambda k: os.path.join(U, [f for f in os.listdir(U) if k in f][0])  # noqa: E731

cfg = {
    "voice": os.path.join(ROOT, "..", "shorts", "in-this-world-wet-shoulder", "VO_brute_kokoro.wav"),
    "work": "/tmp/claude-0/s/792050222446/scratchpad/v20",
    "out": os.path.join(ROOT, "..", "shorts", "in-this-world-wet-shoulder"),
    "mix_out": os.path.join(ROOT, "public", "shoulder", "audio.mp3"),
    "words_json": os.path.join(HERE, "words.json"),
    "mouth_json": os.path.join(HERE, "mouth.json"),
    "sfx_files": {"boom": pick("ffc4a4a6"), "fahhh": pick("733c7637"), "woosh": pick("woosh"), "riser": pick("riser")},
    # (word right after the pause, occurrence, pause length in s)
    "pauses": [
        ("a", 0, 0.6),
        ("dad", 0, 0.5),
        ("dry", 0, 0.45),
        ("the", 2, 0.4),
        ("and", 0, 0.9),
        ("every", 0, 0.45),
        ("somewhere", 0, 0.5),
        ("his", 1, 0.7),
        ("max", 2, 0.3),
        ("but", 0, 0.4),
        ("then", 1, 0.9),
        ("sunday", 2, 0.5),
        ("he", 1, 0.5),
        ("he", 2, 0.8),
        ("grandpa", 1, 0.6),
        ("i", 0, 0.7),
        ("i'm", 0, 0.6),
        ("that", 0, 0.8),
        ("but", 1, 0.4),
        ("now", 1, 1.0),
        ("whose", 0, 0.7),
    ],
    "from_lines": True,
    "sfx": [
        ("boom", "wet", 0, "s", -6, None),
        ("boom", "dry", 0, "s", -8, None),
        ("fahhh", "wet", 1, "e", -7, None),
        ("boom", "soaked", 1, "s", -5, None),
        ("riser", "remembered", 0, "s", -8, 2.0),
        ("boom", "remembered", 0, "s", -6, None),
        ("boom", "months", 0, "s", -5, None),
        ("woosh", "ran", 0, "s", -9, None),
        ("boom", "smiling", 0, "s", -10, None),
    ],
}

if __name__ == "__main__":
    run(cfg)



