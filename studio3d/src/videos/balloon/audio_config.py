"""Audio config for "In this town black balloon (VO: ElevenLabs)  (VO: Kokoro am_fenrir, free local TTS)".  Run:  python3 src/videos/sleep/audio_config.py"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from audio_pipeline import run  # noqa: E402

U = "/root/.claude/uploads/72f2017c-3e05-5120-8070-fcdb14779307"
pick = lambda k: os.path.join(U, [f for f in os.listdir(U) if k in f][0])  # noqa: E731

cfg = {
    "voice": os.path.join(ROOT, "..", "shorts", "in-this-town-black-balloon", "VO_elevenlabs.mp3"),
    "work": "/tmp/claude-0/s/792050222446/scratchpad/v22",
    "out": os.path.join(ROOT, "..", "shorts", "in-this-town-black-balloon"),
    "mix_out": os.path.join(ROOT, "public", "balloon", "audio.mp3"),
    "words_json": os.path.join(HERE, "words.json"),
    "mouth_json": os.path.join(HERE, "mouth.json"),
    "sfx_files": {"boom": pick("ffc4a4a6"), "fahhh": pick("733c7637"), "woosh": pick("woosh"), "riser": pick("riser")},
    "default_pause": 0.38,
    "tempo": 1.05,
    "pauses": [],
    "sfx": [
        ("boom", "black", 0, "s", -4, None),
        ("fahhh", "lazy", 0, "e", -7, None),
        ("boom", "pops", 0, "s", -6, None),
        ("boom", "pop", 0, "s", -9, None),
        ("boom", "pop", 1, "s", -9, None),
        ("boom", "pop", 2, "s", -7, None),
        ("woosh", "followed", 0, "s", -9, None),
        ("riser", "opened", 0, "s", -6, 2.4),
        ("boom", "opened", 0, "s", -3, None),
        ("boom", "saving", 0, "s", -5, None),
        ("riser", "anymore", 0, "s", -7, 2.4),
        ("boom", "anymore", 0, "s", -3, None),
    ],
}

if __name__ == "__main__":
    run(cfg)
