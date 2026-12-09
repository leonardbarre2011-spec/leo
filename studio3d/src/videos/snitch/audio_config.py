"""Audio config for "My son talks to animals and they all snitch (VO: Kokoro am_fenrir, free local TTS)".  Run:  python3 src/videos/sleep/audio_config.py"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from audio_pipeline import run  # noqa: E402

U = "/root/.claude/uploads/72f2017c-3e05-5120-8070-fcdb14779307"
pick = lambda k: os.path.join(U, [f for f in os.listdir(U) if k in f][0])  # noqa: E731

cfg = {
    "voice": os.path.join(ROOT, "..", "shorts", "my-son-talks-to-animals", "VO_brute_kokoro.wav"),
    "work": "/tmp/claude-0/s/792050222446/scratchpad/v8",
    "out": os.path.join(ROOT, "..", "shorts", "my-son-talks-to-animals"),
    "mix_out": os.path.join(ROOT, "public", "snitch", "audio.mp3"),
    "words_json": os.path.join(HERE, "words.json"),
    "mouth_json": os.path.join(HERE, "mouth.json"),
    "sfx_files": {"boom": pick("ffc4a4a6"), "fahhh": pick("733c7637"), "woosh": pick("woosh"), "riser": pick("riser")},
    # (word right after the pause, occurrence, pause length in s)
    "pauses": [
        ("problem", 0, 0.25),
        ("he", 0, 0.4),  # after "they all snitch" boom
        ("he", 1, 0.35),  # dog -> cat
        ("he", 2, 0.35),  # cat -> parrot
        ("so", 0, 0.45),
        ("total", 0, 0.25),
        ("then", 0, 0.5),  # comedic silence after "one week"
        ("who", 0, 0.3),
        ("he", 5, 0.45),  # pigeon -> reveal
        ("now", 0, 0.7),  # after car boom
        ("comment", 0, 0.45),
    ],
    "fixes": [("who", 0, 1, ["Coo..."]), ("girlfriend", 0, 1, ["girlfriend!"]), ("total", 0, 2, ["Total", "silence."])],
    "sfx": [
        ("boom", "snitch", 0, "e", -5, 1.0),
        ("woosh", "he", 1, "s", -9, None),
        ("boom", "girlfriend", 1, "e", -6, 1.0),
        ("woosh", "video", 0, "e", -8, None),
        ("riser", "car", 0, "s", -3, 2.45),
        ("boom", "car", 0, "e", -3, None),
        ("fahhh", "bread", 0, "e", -7, None),
    ],
}

if __name__ == "__main__":
    run(cfg)



