"""Generate narration (edge-tts) per shot + timeline.json with word timings.

Usage: python3 gen_tts.py [story.json] [build]   (writes <build>/tts/*.mp3, <build>/timeline.json)
"""
import asyncio, json, os, subprocess, sys

try:  # route TLS through the sandbox proxy CA when present
    import certifi
    if os.path.exists("/root/.ccr/ca-bundle.crt"):
        certifi.where = lambda: "/root/.ccr/ca-bundle.crt"
except ImportError:
    pass
import edge_tts

HERE = os.path.dirname(os.path.abspath(__file__))
STORY = sys.argv[1] if len(sys.argv) > 1 else "story.json"
BUILD = os.path.join(HERE, sys.argv[2] if len(sys.argv) > 2 else "build")
OUT = os.path.join(BUILD, "tts")
GAP = 0.32          # silence after each line (s)
LEAD_IN = 0.35      # silence before the first line
TAIL = {"rule": 0.55, "note": 0.7, "night": 2.6, "empty": 0.15, "rang": 0.4, "except": 0.5, "behind": 0.4, "smile": 2.8, "hat": 0.4, "freeze": 0.2}


async def synth(text, voice, rate, path):
    words = []
    c = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    with open(path, "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                words.append({"w": ch["text"], "t": ch["offset"] / 1e7,
                              "d": ch["duration"] / 1e7})
    return words


def duration(path):
    out = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries",
                                   "format=duration", "-of", "csv=p=0", path])
    return float(out)


async def main():
    os.makedirs(OUT, exist_ok=True)
    story = json.load(open(os.path.join(HERE, STORY)))
    t = LEAD_IN
    shots = []
    for s in story["shots"]:
        p = os.path.join(OUT, s["id"] + ".mp3")
        for attempt in range(5):
            try:
                words = await synth(s["text"], story["voice"], story["rate"], p)
                break
            except Exception as e:  # transient service errors
                print("retry", s["id"], e.__class__.__name__)
                await asyncio.sleep(2 + attempt * 3)
        else:
            raise SystemExit("TTS failed for " + s["id"])
        d = duration(p)
        start = t if shots else 0.0
        audio_at = t
        end = t + d + GAP + TAIL.get(s["id"], 0.0)
        shots.append({"id": s["id"], "text": s["text"], "start": start,
                      "end": end, "audio": p, "audio_at": audio_at,
                      "words": [dict(w, t=w["t"] + audio_at) for w in words]})
        t = end
    json.dump({"duration": t, "shots": shots},
              open(os.path.join(BUILD, "timeline.json"), "w"),
              ensure_ascii=False, indent=1)
    print(f"total {t:.2f}s")
    for s in shots:
        print(f"{s['id']:8s} {s['start']:6.2f} -> {s['end']:6.2f}")

asyncio.run(main())
