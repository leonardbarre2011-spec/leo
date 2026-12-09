"""Audio config for "In this world everyone has a battery (VO: Kokoro am_fenrir, free local TTS)".  Run:  python3 src/videos/sleep/audio_config.py"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from audio_pipeline import run  # noqa: E402

U = "/root/.claude/uploads/72f2017c-3e05-5120-8070-fcdb14779307"
pick = lambda k: os.path.join(U, [f for f in os.listdir(U) if k in f][0])  # noqa: E731

cfg = {
    "voice": os.path.join(ROOT, "..", "shorts", "in-this-world-batteries", "VO_brute_kokoro.wav"),
    "work": "/tmp/claude-0/s/792050222446/scratchpad/v14",
    "out": os.path.join(ROOT, "..", "shorts", "in-this-world-batteries"),
    "mix_out": os.path.join(ROOT, "public", "battery", "audio.mp3"),
    "words_json": os.path.join(HERE, "words.json"),
    "mouth_json": os.path.join(HERE, "mouth.json"),
    "sfx_files": {"boom": pick("ffc4a4a6"), "fahhh": pick("733c7637"), "woosh": pick("woosh"), "riser": pick("riser")},
    # (word right after the pause, occurrence, pause length in s)
    "pauses": [
        ("dad", 0, 0.3),
        ("two", 0, 0.15),
        ("i'm", 0, 0.2),
        ("my", 0, 0.4),
        ("one", 0, 0.15),
        ("goo", 0, 0.2),
        ("that", 0, 0.25),
        ("then", 0, 0.5),
        ("his", 0, 0.25),
        ("nine", 0, 0.2),
        ("because", 0, 0.3),
        ("group", 0, 0.3),
        ("then", 1, 0.5),
        ("goo", 1, 0.2),
        ("that", 1, 0.25),
        ("she", 0, 0.35),
        ("now", 0, 0.5),
        ("and", 0, 0.25),
        ("comment", 0, 0.5),
    ],
    "from_lines": True,
    "sfx": [
        ("boom", "two", 0, "s", -6, None),
        ("boom", "hundred", 0, "s", -6, None),
        ("woosh", "then", 0, "s", -9, None),
        ("riser", "thousand", 0, "s", -5, 2.45),
        ("boom", "thousand", 0, "e", -3, None),
        ("boom", "hug", 0, "e", -4, None),
        ("woosh", "then", 1, "s", -9, None),
        ("boom", "wrong", 0, "s", -3, None),
        ("boom", "second", 0, "s", -3, None),
        ("fahhh", "we", 0, "e", -7, None),
    ],
}

if __name__ == "__main__":
    run(cfg)



