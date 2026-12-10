"""Audio config for "In this world your heart glows (VO: Kokoro am_fenrir, free local TTS)".  Run:  python3 src/videos/sleep/audio_config.py"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from audio_pipeline import run  # noqa: E402

U = "/root/.claude/uploads/72f2017c-3e05-5120-8070-fcdb14779307"
pick = lambda k: os.path.join(U, [f for f in os.listdir(U) if k in f][0])  # noqa: E731

cfg = {
    "voice": os.path.join(ROOT, "..", "shorts", "in-this-world-glowing-hearts", "VO_brute_kokoro.wav"),
    "work": "/tmp/claude-0/s/792050222446/scratchpad/v15",
    "out": os.path.join(ROOT, "..", "shorts", "in-this-world-glowing-hearts"),
    "mix_out": os.path.join(ROOT, "public", "heart", "audio.mp3"),
    "words_json": os.path.join(HERE, "words.json"),
    "mouth_json": os.path.join(HERE, "mouth.json"),
    "sfx_files": {"boom": pick("ffc4a4a6"), "fahhh": pick("733c7637"), "woosh": pick("woosh"), "riser": pick("riser")},
    # (word right after the pause, occurrence, pause length in s)
    "pauses": [
        ("when", 0, 0.3),
        ("bright", 0, 0.25),
        ("when", 1, 0.5),
        ("nothing", 0, 0.6),
        ("when", 2, 0.5),
        ("fireworks", 0, 0.3),
        ("at", 2, 0.6),
        ("my", 0, 0.35),
        ("and", 0, 0.35),
        ("ha", 0, 0.3),
        ("then", 0, 0.5),
        ("and", 1, 0.35),
        ("it", 1, 0.45),
        ("my", 2, 0.6),
        ("goo", 0, 0.25),
        ("that", 0, 0.3),
        ("now", 0, 0.5),
        ("every", 0, 0.2),
        ("single", 0, 0.15),
        ("day", 0, 0.15),
        ("comment", 0, 0.5),
    ],
    "from_lines": True,
    "sfx": [
        ("boom", "pink", 0, "s", -6, None),
        ("fahhh", "nothing", 0, "s", -7, None),
        ("boom", "fireworks", 0, "s", -4, None),
        ("woosh", "at", 2, "s", -9, None),
        ("boom", "lit", 0, "s", -4, None),
        ("woosh", "then", 0, "s", -9, None),
        ("riser", "bright", 1, "s", -5, 1.9),
        ("boom", "fire", 0, "s", -3, None),
        ("boom", "blackmail", 0, "s", -3, None),
        ("boom", "day", 0, "s", -6, None),
    ],
}

if __name__ == "__main__":
    run(cfg)



