"""Audio config for "My son freezes time when someone yells his name (VO: Kokoro am_fenrir, free local TTS)".  Run:  python3 src/videos/sleep/audio_config.py"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from audio_pipeline import run  # noqa: E402

U = "/root/.claude/uploads/72f2017c-3e05-5120-8070-fcdb14779307"
pick = lambda k: os.path.join(U, [f for f in os.listdir(U) if k in f][0])  # noqa: E731

cfg = {
    "voice": os.path.join(ROOT, "..", "shorts", "my-son-freezes-time", "VO_brute_kokoro.wav"),
    "work": "/tmp/claude-0/s/792050222446/scratchpad/v7",
    "out": os.path.join(ROOT, "..", "shorts", "my-son-freezes-time"),
    "mix_out": os.path.join(ROOT, "public", "freeze", "audio.mp3"),
    "words_json": os.path.join(HERE, "words.json"),
    "mouth_json": os.path.join(HERE, "mouth.json"),
    "sfx_files": {"boom": pick("ffc4a4a6"), "fahhh": pick("733c7637"), "woosh": pick("woosh"), "riser": pick("riser")},
    # (word right after the pause, occurrence, pause length in s)
    "pauses": [
        ("the", 0, 0.5),  # freeze beat after mom's "LEO!"
        ("at", 0, 0.4),
        ("though", 0, 0.45),  # freeze beat after teacher
        ("then", 0, 0.4),
        ("he", 2, 0.45),  # freeze beat after bully
        ("then", 1, 0.8),  # the bully trips
        ("leo", 3, 0.5),  # suspense before baby
        ("she'd", 0, 0.45),
        ("we", 1, 0.4),
        ("whatever", 0, 0.5),
    ],
    "fixes": [
        ("leo", 0, 1, ["LEO!"]),
        ("leo", 1, 1, ["LEO!"]),
        ("though", 0, 1, ["So"]),
        ("yo's", 0, 2, ["Yo,", "LEO!"]),
        ("leo", 3, 1, ["LEO!"]),
        ("mid", 0, 2, ["mid-air."]),
        ("mid", 0, 2, ["mid-jump."]),
        ("she'd", 0, 1, ["She's"]),
    ],
    "sfx": [
        ("boom", "leo", 0, "e", -5, 1.0),
        ("boom", "leo", 1, "e", -6, 1.0),
        ("woosh", "copied", 0, "s", -8, None),
        ("boom", "leo", 2, "e", -6, 1.0),
        ("boom", "together", 0, "e", -4, None),
        ("riser", "leo", 3, "s", -3, 2.45),
        ("boom", "leo", 3, "e", -3, None),
        ("fahhh", "hours", 0, "e", -7, None),
        ("boom", "name", 1, "e", -4, None),
    ],
}

if __name__ == "__main__":
    run(cfg)



