"""Audio config for "My son grows a foot every time he lies (VO: Kokoro am_fenrir, free local TTS)".  Run:  python3 src/videos/sleep/audio_config.py"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from audio_pipeline import run  # noqa: E402

U = "/root/.claude/uploads/72f2017c-3e05-5120-8070-fcdb14779307"
pick = lambda k: os.path.join(U, [f for f in os.listdir(U) if k in f][0])  # noqa: E731

cfg = {
    "voice": os.path.join(ROOT, "..", "shorts", "my-son-grows-when-he-lies", "VO_brute_kokoro.wav"),
    "work": "/tmp/claude-0/s/792050222446/scratchpad/v6",
    "out": os.path.join(ROOT, "..", "shorts", "my-son-grows-when-he-lies"),
    "mix_out": os.path.join(ROOT, "public", "lies", "audio.mp3"),
    "words_json": os.path.join(HERE, "words.json"),
    "mouth_json": os.path.join(HERE, "mouth.json"),
    "sfx_files": {"boom": pick("ffc4a4a6"), "fahhh": pick("733c7637"), "woosh": pick("woosh"), "riser": pick("riser")},
    # (word right after the pause, occurrence, pause length in s)
    "pauses": [
        ("did", 0, 0.2),
        ("did", 1, 0.45),  # after "No." + grow
        ("by", 0, 0.45),  # after "Yes!" + grow
        ("at", 0, 0.4),  # after ceiling boom
        ("the", 2, 0.5),  # dog ate it -> school roof
        ("then", 0, 0.4),
        ("no", 1, 0.5),  # suspense before the big lie
        ("now", 0, 0.7),  # giant grow
        ("and", 0, 0.3),
    ],
    "fixes": [("yes", 0, 1, ["Yes!"]), ("where's", 0, 1, ["Where", "is"])],
    # (kind, word, occurrence, edge, gain dB, cut s)
    "sfx": [
        ("woosh", "no", 0, "s", -9, None),
        ("boom", "no", 0, "e", -5, 1.0),
        ("boom", "yes", 0, "e", -6, 0.9),
        ("boom", "ceiling", 0, "e", -5, 1.0),
        ("riser", "school", 1, "s", -3, 2.45),
        ("boom", "school", 1, "s", -4, None),
        ("fahhh", "anymore", 0, "e", -7, None),
        ("riser", "no", 1, "s", -3, 2.45),
        ("boom", "no", 1, "e", -3, None),
        ("woosh", "clouds", 0, "s", -8, None),
    ],
}

if __name__ == "__main__":
    run(cfg)


