"""Audio config for "In this world lies cost years (VO: Kokoro am_fenrir, free local TTS)".  Run:  python3 src/videos/sleep/audio_config.py"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from audio_pipeline import run  # noqa: E402

U = "/root/.claude/uploads/72f2017c-3e05-5120-8070-fcdb14779307"
pick = lambda k: os.path.join(U, [f for f in os.listdir(U) if k in f][0])  # noqa: E731

cfg = {
    "voice": os.path.join(ROOT, "..", "shorts", "in-this-world-lies-cost-years", "VO_brute_kokoro.wav"),
    "work": "/tmp/claude-0/s/792050222446/scratchpad/v18",
    "out": os.path.join(ROOT, "..", "shorts", "in-this-world-lies-cost-years"),
    "mix_out": os.path.join(ROOT, "public", "truth", "audio.mp3"),
    "words_json": os.path.join(HERE, "words.json"),
    "mouth_json": os.path.join(HERE, "mouth.json"),
    "sfx_files": {"boom": pick("ffc4a4a6"), "fahhh": pick("733c7637"), "woosh": pick("woosh"), "riser": pick("riser")},
    # (word right after the pause, occurrence, pause length in s)
    "pauses": [
        ("and", 0, 0.4),
        ("gives", 0, 0.35),
        ("max", 0, 0.7),
        ("a", 1, 0.5),
        ("his", 0, 0.6),
        ("i", 0, 0.4),
        ("i'm", 0, 0.35),
        ("by", 0, 0.5),
        ("at", 0, 0.8),
        ("the", 0, 0.3),
        ("my", 0, 0.5),
        ("i", 1, 0.25),
        ("i", 2, 0.25),
        ("tyler", 1, 0.6),
        ("but", 0, 0.35),
        ("then", 0, 0.7),
        ("who", 0, 0.4),
        ("everyone", 0, 0.5),
        ("it", 1, 0.4),
        ("five", 1, 0.5),
        ("gone", 0, 0.3),
        ("max", 2, 0.7),
        ("but", 1, 0.5),
        ("and", 2, 0.4),
        ("tyler", 4, 0.7),
        ("it", 3, 0.8),
        ("i", 3, 0.3),
        ("i'm", 1, 0.4),
        ("and", 3, 0.8),
        ("tyler", 5, 0.5),
        ("now", 0, 0.7),
        ("honestly", 0, 0.5),
        ("your", 2, 0.4),
        ("and", 4, 0.7),
        ("dad's", 1, 0.3),
        ("i", 4, 0.5),
        ("would", 0, 0.8),
        ("comment", 0, 0.3),
    ],
    "from_lines": True,
    "sfx": [
        ("boom", "life", 0, "s", -6, None),
        ("boom", "forty", 0, "s", -6, None),
        ("boom", "gray", 0, "s", -5, None),
        ("woosh", "at", 0, "s", -9, None),
        ("boom", "eighty", 0, "s", -4, None),
        ("boom", "smashed", 0, "s", -4, None),
        ("boom", "max", 1, "s", -3, None),
        ("boom", "gone", 0, "s", -5, None),
        ("boom", "younger", 0, "s", -4, None),
        ("boom", "terrible", 0, "s", -8, None),
        ("fahhh", "cooking", 1, "s", -7, None),
        ("riser", "smashed", 0, "s", -6, 1.6),
    ],
}

if __name__ == "__main__":
    run(cfg)



