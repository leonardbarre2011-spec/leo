"""Audio config for "Every time my son hiccups gravity turns off (VO: Kokoro am_fenrir, free local TTS)".  Run:  python3 src/videos/sleep/audio_config.py"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from audio_pipeline import run  # noqa: E402

U = "/root/.claude/uploads/72f2017c-3e05-5120-8070-fcdb14779307"
pick = lambda k: os.path.join(U, [f for f in os.listdir(U) if k in f][0])  # noqa: E731

cfg = {
    "voice": os.path.join(ROOT, "..", "shorts", "my-son-hiccups-gravity", "VO_brute_kokoro.wav"),
    "work": "/tmp/claude-0/s/792050222446/scratchpad/v9",
    "out": os.path.join(ROOT, "..", "shorts", "my-son-hiccups-gravity"),
    "mix_out": os.path.join(ROOT, "public", "hiccup", "audio.mp3"),
    "words_json": os.path.join(HERE, "words.json"),
    "mouth_json": os.path.join(HERE, "mouth.json"),
    "sfx_files": {"boom": pick("ffc4a4a6"), "fahhh": pick("733c7637"), "woosh": pick("woosh"), "riser": pick("riser")},
    # (word right after the pause, occurrence, pause length in s)
    "pauses": [
        ("gravity", 0, 0.3),
        ("breakfast", 0, 0.45),
        ("the", 1, 0.35),  # -> "The dog"
        ("then", 0, 0.45),
        ("we", 0, 0.45),  # after "for an hour"
        ("now", 0, 0.45),
        ("and", 0, 0.4),
        ("comment", 0, 0.4),
    ],
    "from_lines": True,
    "sfx": [
        ("boom", "hic", 0, "s", -5, 1.0),
        ("woosh", "breakfast", 0, "s", -9, None),
        ("woosh", "dog", 0, "s", -9, None),
        ("riser", "pencils", 0, "s", -4, 2.45),
        ("boom", "hic", 1, "s", -3, None),
        ("fahhh", "hour", 0, "e", -7, None),
        ("boom", "hic", 2, "s", -5, 1.0),
        ("riser", "drink", 0, "s", -4, 2.45),
        ("boom", "sweetie", 0, "e", -4, None),
    ],
}

if __name__ == "__main__":
    run(cfg)



