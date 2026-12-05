"""Audio config for "My son CAN'T be woken up!".  Run:  python3 src/videos/sleep/audio_config.py"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from audio_pipeline import run  # noqa: E402

U = "/root/.claude/uploads/72f2017c-3e05-5120-8070-fcdb14779307"
pick = lambda k: os.path.join(U, [f for f in os.listdir(U) if k in f][0])  # noqa: E731

cfg = {
    "voice": pick("29d62c53"),
    "work": "/tmp/claude-0/s/792050222446/scratchpad/v2",
    "out": os.path.join(ROOT, "..", "shorts", "my-son-cant-be-woken-up"),
    "mix_out": os.path.join(ROOT, "public", "sleep", "audio.mp3"),
    "words_json": os.path.join(HERE, "words.json"),
    "mouth_json": os.path.join(HERE, "mouth.json"),
    "sfx_files": {"boom": pick("ffc4a4a6"), "fahhh": pick("733c7637"), "woosh": pick("woosh"), "riser": pick("riser")},
    # (word right after the pause, occurrence, pause length in s)
    "pauses": [
        ("free", 0, 0.70),  # suspense before the whisper (riser)
        ("he", 4, 0.45),  # after "Free pizza."
        ("the", 3, 0.30),  # before "The air horn broke." (riser cut)
        ("then", 0, 0.42),  # scene changes (woosh)
        ("then", 1, 0.42),
        ("then", 2, 0.42),
        ("so", 0, 0.40),  # after the fahhh
    ],
    # (kind, word, occurrence, edge, gain dB, cut s)
    "sfx": [
        ("boom", "snoring", 0, "e", -7, 0.9),
        ("boom", "school", 0, "e", -7, 0.9),
        ("woosh", "then", 0, "s", -8, None),
        ("riser", "the", 3, "s", -3, 2.45),
        ("boom", "broke", 0, "s", -5, None),
        ("woosh", "then", 1, "s", -8, None),
        ("boom", "slid", 0, "s", -6, 1.0),
        ("boom", "over", 0, "e", -7, 0.9),
        ("woosh", "then", 2, "s", -8, None),
        ("boom", "in", 2, "e", -7, 0.9),
        ("fahhh", "awake", 0, "e", -7, None),
        ("riser", "free", 0, "s", -2, 2.45),
        ("boom", "free", 0, "s", -5, None),
        ("boom", "pizza", 1, "e", -7, 0.9),
    ],
}

if __name__ == "__main__":
    run(cfg)
