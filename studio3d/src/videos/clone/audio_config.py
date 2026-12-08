"""Audio config for "Every time my son sneezes he clones himself (VO: Kokoro am_fenrir, free local TTS)".  Run:  python3 src/videos/sleep/audio_config.py"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from audio_pipeline import run  # noqa: E402

U = "/root/.claude/uploads/72f2017c-3e05-5120-8070-fcdb14779307"
pick = lambda k: os.path.join(U, [f for f in os.listdir(U) if k in f][0])  # noqa: E731

cfg = {
    "voice": os.path.join(ROOT, "..", "shorts", "my-son-clones", "VO_brute_kokoro.wav"),
    "work": "/tmp/claude-0/s/792050222446/scratchpad/v5",
    "out": os.path.join(ROOT, "..", "shorts", "my-son-clones"),
    "mix_out": os.path.join(ROOT, "public", "clone", "audio.mp3"),
    "words_json": os.path.join(HERE, "words.json"),
    "mouth_json": os.path.join(HERE, "mouth.json"),
    "sfx_files": {"boom": pick("ffc4a4a6"), "fahhh": pick("733c7637"), "woosh": pick("woosh"), "riser": pick("riser")},
    # (word right after the pause, occurrence, pause length in s)
    "pauses": [
        ("one", 0, 0.35),  # after the hook boom
        ("then", 0, 0.30),
        ("now", 0, 0.30),  # riser -> 47
        ("they", 0, 0.35),
        ("the", 1, 0.30),  # "The teacher quit"
        ("then", 1, 0.55),
        ("on", 0, 0.40),  # "Ah... ah..."
        ("now", 1, 0.55),  # after the ACHOO
        ("comment", 0, 0.45),
    ],
    "fixes": [
        ("though", 0, 1, ["So"]),
        ("in", 1, 3, ["an", "A", "PLUS."]),
        ("on", 0, 4, ["Ah...", "ah...", "ACHOO!"]),
    ],
    # (kind, word, occurrence, edge, gain dB, cut s)
    "sfx": [
        ("boom", "himself", 0, "e", -6, 0.9),
        ("woosh", "two", 0, "s", -8, None),
        ("riser", "47", 0, "s", -3, 2.45),
        ("boom", "47", 0, "e", -4, 1.2),
        ("woosh", "emptied", 0, "s", -8, None),
        ("boom", "quit", 0, "e", -6, 1.0),
        ("riser", "achoo", 0, "s", -3, 2.45),
        ("boom", "achoo", 0, "s", -3, None),
        ("fahhh", "300", 0, "e", -7, None),
    ],
}

if __name__ == "__main__":
    run(cfg)

