"""Burn follower CTAs (call-to-action) onto a finished episode video.

Usage: python3 src/cta.py <ep>
  reads  output/in-this-town-<ep>.mp4 (+ build/<ep>/words.json for timings)
  writes output/in-this-town-<ep>-cta.mp4

CTAs sit in the band between the big titles (top) and the captions (60 %), away from
TikTok's right-hand buttons and bottom caption area. Each one slides/fades in and out.
"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

EP = sys.argv[1]
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
B = os.path.join(ROOT, "build", EP)
D = json.load(open(os.path.join(B, "words.json")))
W, H = 1080, 1920
FONT = os.path.join(ROOT, "assets", "Fredoka.ttf")


def tw(line, wi=0):
    ws = [w for w in D["words"] if w["line"] == line]
    return ws[min(wi, len(ws) - 1)]["t0"]


def font(size):
    f = ImageFont.truetype(FONT, size)
    try:
        f.set_variation_by_axes([700])
    except Exception:
        pass
    return f


def text(d, xy, s, size, fill, stroke=14):
    f = font(size)
    d.text(xy, s, font=f, fill=fill, anchor="mm", stroke_width=stroke, stroke_fill="#1b1b1b")


def pill(d, cx, cy, label, w=430, h=110, col="#fe2c55"):
    d.rounded_rectangle([cx - w // 2 + 6, cy - h // 2 + 10, cx + w // 2 + 6, cy + h // 2 + 10], radius=h // 2, fill="#1b1b1b")
    d.rounded_rectangle([cx - w // 2, cy - h // 2, cx + w // 2, cy + h // 2], radius=h // 2, fill=col, outline="#1b1b1b", width=8)
    text(d, (cx, cy + 2), label, 62, "#ffffff", 0)


def heart(d, cx, cy, s=60, col="#fe2c55"):
    pts = []
    import math
    for i in range(80):
        a = i / 80 * 2 * math.pi
        x = 16 * math.sin(a) ** 3
        y = 13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a)
        pts.append((cx + x * s / 16, cy - y * s / 16))
    d.polygon(pts, fill=col, outline="#1b1b1b", width=8)


def bookmark(d, cx, cy, s=60, col="#ffd166"):
    d.polygon([(cx - s * 0.6, cy - s), (cx + s * 0.6, cy - s), (cx + s * 0.6, cy + s), (cx, cy + s * 0.45), (cx - s * 0.6, cy + s)], fill=col, outline="#1b1b1b", width=8)


def card(kind, lines, y=0.42):
    """Build one transparent full-frame PNG for a CTA."""
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    cy = int(H * y)
    if kind == "follow":
        text(d, (W // 2, cy - 70), lines[0], 76, "#ffffff")
        text(d, (W // 2, cy + 20), lines[1], 92, "#e8ff3a", 18)
        pill(d, W // 2, cy + 150, "+ FOLLOW")
    elif kind == "save":
        bookmark(d, W // 2 - 300, cy, 58)
        text(d, (W // 2 + 40, cy - 40), lines[0], 80, "#ffffff")
        text(d, (W // 2 + 40, cy + 50), lines[1], 80, "#ffd166", 16)
    elif kind == "heart":
        heart(d, W // 2, cy - 110, 70)
        text(d, (W // 2, cy + 10), lines[0], 80, "#ffffff")
        text(d, (W // 2, cy + 100), lines[1], 80, "#ff70a6", 16)
    else:  # plain two-line text
        text(d, (W // 2, cy - 45), lines[0], 78, "#ffffff")
        if len(lines) > 1:
            text(d, (W // 2, cy + 45), lines[1], 88, "#e8ff3a", 18)
    return im


CUES = {
    "nostalgia": lambda: [
        ("text", ["WAIT FOR", "THE ENDING…"], 0.25, tw(1) + 0.4, 0.42),
        ("follow", ["FOLLOW IF YOU", "REMEMBER THIS"], tw(2, 4), tw(3) - 0.1, 0.40),
        ("save", ["SAVE THIS", "FOR LATER"], tw(5, 4), tw(6) - 0.1, 0.42),
        ("heart", ["DROP A HEART IF", "YOU WERE THERE"], tw(7), tw(8) - 0.1, 0.40),
        ("text", ["TEAM 2016 OR 2023?", "COMMENT BELOW"], tw(13), tw(14) - 0.05, 0.42),
        ("follow", ["PART 2?", "FOLLOW FOR MORE"], tw(19), D["duration"] + 0.8, 0.44),
    ],
}
GENERIC = lambda: [
    ("text", ["WAIT FOR", "THE ENDING…"], 0.25, 2.6, 0.42),
    ("follow", ["FOLLOW FOR", "MORE TOWNS"], D["duration"] * 0.35, D["duration"] * 0.35 + 3.0, 0.40),
    ("text", ["WHAT WOULD YOU DO?", "COMMENT BELOW"], D["duration"] * 0.7, D["duration"] * 0.7 + 2.6, 0.42),
    ("follow", ["PART 2?", "FOLLOW FOR MORE"], D["duration"] - 2.4, D["duration"] + 0.8, 0.44),
]

cues = (CUES.get(EP) or GENERIC)()
src = os.path.join(ROOT, "output", f"in-this-town-{EP}.mp4")
dst = os.path.join(ROOT, "output", f"in-this-town-{EP}-cta.mp4")
tmp = os.path.join(B, "cta"); os.makedirs(tmp, exist_ok=True)
inputs, filt, last = ["-i", src], [], "0:v"
for i, (kind, lines, a, b, y) in enumerate(cues):
    p = os.path.join(tmp, f"cta{i}.png"); card(kind, lines, y).save(p)
    dur = b - a
    inputs += ["-loop", "1", "-t", f"{dur:.3f}", "-i", p]
    # fade in/out, slide up 40 px on entry
    filt.append(f"[{i + 1}:v]format=rgba,fade=in:st=0:d=0.15:alpha=1,fade=out:st={max(0, dur - 0.25):.3f}:d=0.25:alpha=1,setpts=PTS+{a:.3f}/TB[c{i}]")
    filt.append(f"[{last}][c{i}]overlay=x=0:y='40*max(0,1-(t-{a:.3f})/0.15)':enable='between(t,{a:.3f},{b:.3f})':eof_action=pass[v{i}]")
    last = f"v{i}"
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *inputs, "-filter_complex", ";".join(filt), "-map", f"[{last}]", "-map", "0:a",
                "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", dst], check=True)
print("cta ok", dst, len(cues), "CTAs")
