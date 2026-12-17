"""Audio config for "In this town" — umbrella (VO: Kokoro am_fenrir).  Run: python3 src/videos/truck/audio_config.py"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from audio_pipeline import run  # noqa: E402

U = "/root/.claude/uploads/72f2017c-3e05-5120-8070-fcdb14779307"
pick = lambda k: os.path.join(U, [f for f in os.listdir(U) if k in f][0])  # noqa: E731
D = os.path.join(ROOT, "..", "shorts", "in-this-world-love-umbrella")

cfg = {
    "voice": os.path.join(D, "VO_brute_kokoro.wav"),
    "from_lines": True,
    "work": "/tmp/claude-0/s/792050222446/scratchpad/t_umbrella",
    "out": D,
    "mix_out": os.path.join(ROOT, "public", "umbrella", "audio.mp3"),
    "words_json": os.path.join(HERE, "words.json"),
    "mouth_json": os.path.join(HERE, "mouth.json"),
    "sfx_files": {"boom": pick("ffc4a4a6"), "fahhh": pick("733c7637"), "woosh": pick("woosh"), "riser": pick("riser")},
    "default_pause": 2.0,
    "pauses": [],
    "sfx": [
        ('boom', 'loves', 0, 's', -5, None),
        ('woosh', 'mom', 0, 's', -8, None),
        ('fahhh', 'him', 0, 'e', -7, None),
        ('boom', 'never', 0, 's', -5, None),
        ('woosh', 'alone', 0, 's', -9, None),
        ('riser', 'walked', 0, 's', -8, 1.6),
        ('boom', 'held', 0, 's', -5, None),
        ('boom', 'click', 0, 's', -4, None),
        ('boom', 'opened', 0, 's', -5, None),
        ('woosh', 'together', 0, 's', -8, None),
        ('boom', 'comment', 0, 's', -6, None),
],
}

if __name__ == "__main__":
    run(cfg)
