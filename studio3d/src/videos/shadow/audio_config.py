"""Audio config for "In this world your shadow shows who you really are (VO: Kokoro am_fenrir, free local TTS)".  Run:  python3 src/videos/sleep/audio_config.py"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from audio_pipeline import run  # noqa: E402

U = "/root/.claude/uploads/72f2017c-3e05-5120-8070-fcdb14779307"
pick = lambda k: os.path.join(U, [f for f in os.listdir(U) if k in f][0])  # noqa: E731

cfg = {
    "voice": os.path.join(ROOT, "..", "shorts", "in-this-world-shadows", "VO_brute_kokoro.wav"),
    "work": "/tmp/claude-0/s/792050222446/scratchpad/v10",
    "out": os.path.join(ROOT, "..", "shorts", "in-this-world-shadows"),
    "mix_out": os.path.join(ROOT, "public", "shadow", "audio.mp3"),
    "words_json": os.path.join(HERE, "words.json"),
    "mouth_json": os.path.join(HERE, "mouth.json"),
    "sfx_files": {"boom": pick("ffc4a4a6"), "fahhh": pick("733c7637"), "woosh": pick("woosh"), "riser": pick("riser")},
    # (word right after the pause, occurrence, pause length in s)
    "pauses": [
        ("my", 0, 0.3),
        ("that", 0, 0.25),
        ("my", 1, 0.35),
        ("then", 0, 0.45),
        ("but", 0, 0.3),
        ("today", 0, 0.4),
        ("his", 0, 0.55),
        ("then", 1, 0.45),
        ("her", 0, 0.45),
        ("now", 0, 0.5),
        ("comment", 0, 0.45),
    ],
    "from_lines": True,
    "sfx": [
        ("boom", "dragon", 0, "e", -6, 1.0),
        ("woosh", "then", 0, "s", -9, None),
        ("riser", "blinds", 0, "e", -4, 2.45),
        ("boom", "stealing", 0, "s", -3, None),
        ("woosh", "around", 0, "e", -9, None),
        ("riser", "turn", 0, "s", -5, 2.45),
        ("boom", "bite", 0, "s", -3, None),
        ("fahhh", "twice", 0, "e", -7, None),
    ],
}

if __name__ == "__main__":
    run(cfg)



