"""Audio config for "In this world spirit animals (VO: Kokoro am_fenrir, free local TTS)".  Run:  python3 src/videos/sleep/audio_config.py"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from audio_pipeline import run  # noqa: E402

U = "/root/.claude/uploads/72f2017c-3e05-5120-8070-fcdb14779307"
pick = lambda k: os.path.join(U, [f for f in os.listdir(U) if k in f][0])  # noqa: E731

cfg = {
    "voice": os.path.join(ROOT, "..", "shorts", "in-this-world-spirit-animals", "VO_brute_kokoro.wav"),
    "work": "/tmp/claude-0/s/792050222446/scratchpad/v17",
    "out": os.path.join(ROOT, "..", "shorts", "in-this-world-spirit-animals"),
    "mix_out": os.path.join(ROOT, "public", "spirit", "audio.mp3"),
    "words_json": os.path.join(HERE, "words.json"),
    "mouth_json": os.path.join(HERE, "mouth.json"),
    "sfx_files": {"boom": pick("ffc4a4a6"), "fahhh": pick("733c7637"), "woosh": pick("woosh"), "riser": pick("riser")},
    # (word right after the pause, occurrence, pause length in s)
    "pauses": [
        ("mom's", 0, 0.4),
        ("lion", 0, 0.25),
        ("dad's", 0, 0.6),
        ("is", 1, 0.35),
        ("it's", 0, 0.3),
        ("at", 0, 0.6),
        ("is", 2, 0.2),
        ("t-rex", 0, 0.2),
        ("lunch", 0, 0.5),
        ("now", 0, 0.15),
        ("then", 0, 0.6),
        ("her", 0, 0.45),
        ("a", 3, 0.35),
        ("ha", 0, 0.35),
        ("goo", 0, 0.35),
        ("that", 0, 0.3),
        ("mom", 0, 0.35),
        ("and", 0, 0.5),
        ("lion", 1, 0.2),
        ("now", 1, 0.6),
        ("comment", 0, 0.6),
    ],
    "from_lines": True,
    "sfx": [
        ("boom", "lion", 0, "s", -5, None),
        ("fahhh", "squirrel", 0, "s", -7, None),
        ("woosh", "at", 0, "s", -9, None),
        ("boom", "t-rex", 0, "s", -3, None),
        ("woosh", "then", 0, "s", -9, None),
        ("boom", "snitch", 0, "s", -5, None),
        ("riser", "heard", 0, "s", -5, 1.6),
        ("boom", "it", 0, "s", -2, None),
        ("boom", "parrot", 1, "s", -6, None),
    ],
}

if __name__ == "__main__":
    run(cfg)



