"""Audio config for "In this world my brother copies any voice (VO: Kokoro am_fenrir, free local TTS)".  Run:  python3 src/videos/sleep/audio_config.py"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from audio_pipeline import run  # noqa: E402

U = "/root/.claude/uploads/72f2017c-3e05-5120-8070-fcdb14779307"
pick = lambda k: os.path.join(U, [f for f in os.listdir(U) if k in f][0])  # noqa: E731

cfg = {
    "voice": os.path.join(ROOT, "..", "shorts", "my-brother-copies-any-voice", "VO_brute_kokoro.wav"),
    "work": "/tmp/claude-0/s/792050222446/scratchpad/v13",
    "out": os.path.join(ROOT, "..", "shorts", "my-brother-copies-any-voice"),
    "mix_out": os.path.join(ROOT, "public", "voice", "audio.mp3"),
    "words_json": os.path.join(HERE, "words.json"),
    "mouth_json": os.path.join(HERE, "mouth.json"),
    "sfx_files": {"boom": pick("ffc4a4a6"), "fahhh": pick("733c7637"), "woosh": pick("woosh"), "riser": pick("riser")},
    # (word right after the pause, occurrence, pause length in s)
    "pauses": [
        ("watch", 0, 0.2),
        ("hi", 0, 0.25),
        ("the", 1, 0.2),
        ("hello", 0, 0.35),
        ("who", 0, 0.35),
        ("then", 0, 0.5),
        ("what", 0, 0.2),
        ("so", 0, 0.4),
        ("attention", 0, 0.3),
        ("forever", 0, 0.2),
        ("here", 0, 0.35),
        ("but", 0, 0.5),
        ("goo", 0, 0.3),
        ("you're", 0, 0.15),
        ("now", 0, 0.45),
        ("comment", 0, 0.5),
    ],
    "from_lines": True,
    "sfx": [
        ("woosh", "watch", 0, "s", -9, None),
        ("boom", "hi", 0, "s", -6, None),
        ("boom", "hundred", 0, "s", -5, None),
        ("boom", "who", 0, "s", -4, None),
        ("woosh", "then", 0, "s", -9, None),
        ("riser", "intercom", 0, "s", -5, 2.45),
        ("boom", "attention", 0, "s", -4, None),
        ("boom", "forever", 0, "s", -4, None),
        ("woosh", "but", 0, "s", -9, None),
        ("boom", "grounded", 0, "s", -3, None),
        ("fahhh", "real", 0, "e", -7, None),
    ],
}

if __name__ == "__main__":
    run(cfg)



