"""Audio config for "In this town" — soulmate wall (VO: Kokoro am_fenrir).  Run: python3 src/videos/truck/audio_config.py"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from audio_pipeline import run  # noqa: E402

U = "/root/.claude/uploads/72f2017c-3e05-5120-8070-fcdb14779307"
pick = lambda k: os.path.join(U, [f for f in os.listdir(U) if k in f][0])  # noqa: E731
D = os.path.join(ROOT, "..", "shorts", "in-this-world-soulmate-wall")

cfg = {
    "voice": os.path.join(D, "VO_brute_kokoro.wav"),
    "from_lines": True,
    "work": "/tmp/claude-0/s/792050222446/scratchpad/t_soul",
    "out": D,
    "mix_out": os.path.join(ROOT, "public", "soul", "audio.mp3"),
    "words_json": os.path.join(HERE, "words.json"),
    "mouth_json": os.path.join(HERE, "mouth.json"),
    "sfx_files": {"boom": pick("ffc4a4a6"), "fahhh": pick("733c7637"), "woosh": pick("woosh"), "riser": pick("riser")},
    "default_pause": 2.0,
    "pauses": [],
    "sfx": [
        ('boom', 'soulmate', 0, 's', -5, None),
        ('woosh', 'three', 0, 's', -8, None),
        ('fahhh', 'panics', 0, 'e', -7, None),
        ('woosh', 'gaga', 0, 's', -8, None),
        ('boom', 'mine', 0, 's', -5, None),
        ('boom', 'nobody', 0, 's', -5, None),
        ('boom', 'ghost', 0, 's', -6, None),
        ('riser', 'moving', 0, 's', -8, 3.4),
        ('boom', 'ten', 0, 's', -5, None),
        ('boom', 'knock', 0, 's', -4, None),
        ('boom', 'knock', 1, 's', -4, None),
        ('boom', 'knock', 2, 's', -5, None),
        ('boom', 'knock', 3, 's', -5, None),
        ('boom', 'zero', 1, 's', -3, None),
        ('woosh', 'wall', 1, 's', -7, None),
        ('boom', 'goodnight', 0, 's', -5, None),
    ],
}

if __name__ == "__main__":
    run(cfg)
