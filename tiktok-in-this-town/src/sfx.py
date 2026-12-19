"""SFX bed for an episode + mix with the voice (no music: the background track,
"Numbers" by TEMPOREX, is added inside TikTok from its sound library).
Usage: python3 src/sfx.py <episode>  ->  build/<ep>/mix.wav"""
import json, os, subprocess, sys, wave
import numpy as np

EP = sys.argv[1]
SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
B = os.path.join(HERE, "..", "build", EP)
D = json.load(open(os.path.join(B, "words.json")))
TOTAL = D["duration"] + 0.8
N = int(TOTAL * SR)
rng = np.random.default_rng(7)
out = np.zeros(N)


def tw(line, wi=0):
    ws = [w for w in D["words"] if w["line"] == line]
    return ws[min(wi, len(ws) - 1)]["t0"]


def T(n): return np.arange(int(n * SR)) / SR
def env(t, a=0.003, d=0.3): return np.minimum(1, t / a) * np.exp(-t / d)
def osc(freqs): return np.sin(2 * np.pi * np.cumsum(freqs) / SR)
def smooth(x, k): return np.convolve(x, np.ones(k) / k, mode="same")
def noise(n): return rng.standard_normal(int(n * SR))


def add(sig, t, g=1.0):
    i = int(max(0, t) * SR); j = min(N, i + len(sig))
    if i < N: out[i:j] += sig[: j - i] * g


def click():
    t = T(0.2); return noise(0.2) * env(t, 0.0003, 0.004) + np.sin(2 * np.pi * 1800 * t) * env(t, 0.0003, 0.01) * 0.6
def boom():
    t = T(1.2); return osc(np.linspace(85, 28, len(t))) * env(t, 0.002, 0.4)
def whoosh(d=0.6, up=True):
    t = T(d); x = smooth(noise(d), 6) - smooth(noise(d), 40); return x * np.sin(np.pi * t / d) ** 2 * 1.2
def siren(d=1.6):
    t = T(d); f = 700 + 350 * np.sin(2 * np.pi * 1.6 * t); return (np.sign(osc(f)) * 0.3 + osc(f)) * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.2) * 0.5
def tick(): return click() * 0.6
def bell(f=660, d=1.2):
    t = T(d); return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.5 * t) + 0.3 * np.sin(2 * np.pi * f * 4 * t)) * env(t, 0.002, 0.4)
def splash():
    t = T(0.9); x = smooth(noise(0.9), 3) * env(t, 0.005, 0.18); x += smooth(noise(0.9), 12) * env(t, 0.02, 0.35) * 0.8; return x
def trombone():
    s = np.zeros(0)
    for i, (f, d) in enumerate([(311, 0.32), (294, 0.32), (277, 0.32), (262, 0.9)]):
        t = T(d); vib = 1 + (0.012 * np.sin(2 * np.pi * 6 * t) if i == 3 else 0)
        w = osc(f * vib * np.ones(len(t))); w = np.tanh(2.5 * w) * np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.06)
        s = np.concatenate([s, w])
    return s * 0.45
def flap(d=1.2):
    t = T(d); return smooth(noise(d), 8) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 9 * t))) * 0.5
def scrape():
    t = T(0.45); return (smooth(noise(0.45), 3) - smooth(noise(0.45), 25)) * np.sin(np.pi * t / 0.45) * 0.9
def bubbles(d=2.0):
    s = np.zeros(int(d * SR))
    for k in range(int(d * 9)):
        t = T(0.08); b = osc(np.linspace(300 + rng.random() * 500, 900 + rng.random() * 600, len(t))) * env(t, 0.002, 0.03)
        i = int(rng.random() * (len(s) - len(b))); s[i:i + len(b)] += b * 0.5
    return s
def slide(f0, f1, d=0.8):
    t = T(d); return osc(np.linspace(f0, f1, len(t))) * np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.08) * 0.5
def plink():
    t = T(0.6); return (np.sin(2 * np.pi * 2400 * t) + 0.6 * np.sin(2 * np.pi * 3600 * t)) * env(t, 0.001, 0.12) * 0.6
def knock():
    t = T(0.15); return (osc(np.linspace(180, 90, len(t))) + smooth(noise(0.15), 4) * 0.5) * env(t, 0.001, 0.03)
def kaching():
    s = np.zeros(int(1.0 * SR)); a = plink(); s[:len(a)] += a
    b = bell(1320, 0.8) * 0.5; i = int(0.12 * SR); s[i:i + len(b)] += b[: len(s) - i]
    return s
def jet(d=2.0):
    t = T(d); x = smooth(noise(d), 5) * (0.8 + 0.2 * np.sin(2 * np.pi * 13 * t)); return x * np.minimum(1, t / 0.1) * np.minimum(1, (d - t) / 0.3) * 0.7
def crickets(d=1.6):
    t = T(d); return np.sin(2 * np.pi * 4500 * t) * (np.sin(2 * np.pi * 30 * t) > 0.3) * (np.sin(2 * np.pi * 2.5 * t) > 0) * 0.12
def shimmer(d=1.4):
    s = np.zeros(int(d * SR))
    for k, m in enumerate([72, 76, 79, 84, 88, 91, 96]):
        b = bell(440 * 2 ** ((m - 69) / 12), 0.9) * 0.35; i = int(k * 0.1 * SR); s[i:i + len(b)] += b[: len(s) - i]
    return s
def cheer(d=1.8):
    t = T(d); x = smooth(noise(d), 6) - smooth(noise(d), 60); return x * np.minimum(1, t / 0.15) * np.exp(-np.maximum(0, t - 0.9) / 0.4) * 1.2
def pop():
    t = T(0.12); return osc(np.linspace(400, 1400, len(t))) * env(t, 0.001, 0.03)
def snore(d=1.4):
    t = T(d); return smooth(noise(d), 30) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.9 * t)) ** 2 * 1.5

def moo(d=1.1):
    t = T(d); f = np.interp(t, [0, 0.15, d * 0.7, d], [120, 150, 135, 95])
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * ph) / k * (1.8 if 400 < k * 135 < 900 else 1) for k in range(1, 12))
    return np.tanh(x * 0.9) * np.minimum(1, t / 0.08) * np.minimum(1, (d - t) / 0.2) * 0.6
def bigpop():
    n = int(0.35 * SR); x = np.zeros(n); p = pop(); x[:len(p)] += p
    b = smooth(noise(0.33), 4) * env(T(0.33), 0.001, 0.06); i = int(0.02 * SR); x[i:i + len(b)] += b[: n - i] * 0.8
    return x
def clang():
    t = T(1.0); return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / dd) for f, a, dd in [(523, 1, 0.5), (1312, 0.6, 0.3), (2170, 0.4, 0.2), (3020, 0.3, 0.12)]) * env(t, 0.001, 9) * 0.5
def boing(d=0.6):
    t = T(d); f = 180 + 260 * t / d + 40 * np.sin(2 * np.pi * 14 * t) * np.exp(-t * 4); return osc(f) * env(t, 0.002, 0.25) * 0.8
def scratch():
    t = T(0.35); return (slide(1400, 180, 0.35) + smooth(noise(0.35), 2) * 0.4) * np.sin(np.pi * t / 0.35)
def swish():
    t = T(0.22); x = smooth(noise(0.22), 3) - smooth(noise(0.22), 18); return x * np.sin(np.pi * t / 0.22) ** 2

def hum(d):
    t = T(d); x = smooth(noise(d), 60) * 1.6 + 0.35 * np.sin(2 * np.pi * 48 * t) + 0.2 * np.sin(2 * np.pi * 96 * t)
    x *= 0.8 + 0.2 * np.sin(2 * np.pi * 7 * t)
    return x * np.minimum(1, t / 0.5)
def zipper(d=0.9):
    s = np.zeros(int(d * SR)); n = int(d * 34)
    for k in range(n):
        c = click() * (0.5 + 0.5 * k / n); i = int(k / n * d * SR); s[i:i + len(c)] += c[: len(s) - i]
    return s
def steps(d=1.6, rate=4.5):
    s = np.zeros(int(d * SR))
    for k in range(int(d * rate)):
        c = knock() * 0.6; i = int(k / rate * SR); s[i:i + len(c)] += c[: len(s) - i]
    return s
def breeze(d=3.0):
    t = T(d); return (smooth(noise(d), 25) - smooth(noise(d), 200)) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.4 * t)) * np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.6) * 2.5


C = {}
C["gravity"] = lambda: [
    (whoosh(1.2), 0.0, 0.5), (tick(), tw(0, 7), 0.5), (bell(), tw(0, 7) + 0.05, 0.25),
    (siren(2.0), tw(1), 0.35), (whoosh(0.5), tw(2) + 0.1, 0.4), (pop(), tw(3) + 0.3, 0.4),
    (scrape(), tw(7) + 0.2, 0.25), (whoosh(0.9), tw(7, 7), 0.8), (flap(1.3), tw(8, 4), 0.35),
    (tick(), tw(8, 7), 0.5), (bell(520), tw(10) + 0.4, 0.2), (snore(1.6), tw(11) + 0.3, 0.5),
    (snore(1.6), tw(12) + 0.3, 0.4), (whoosh(0.4), tw(13) + 1.0, 0.4),
    (boom(), tw(14), 1.0), (click(), tw(14), 0.8), (slide(1200, 300, 0.5), tw(15), 0.35), (splash(), tw(15) + 0.55, 0.9),
    (tick(), tw(17, 5), 0.5), (bell(), tw(17, 5) + 0.05, 0.2), (pop(), tw(17, 8) + 0.5, 0.35),
    (trombone(), tw(19) + 0.2, 0.55),
]
C["snow"] = lambda: [
    (shimmer(1.4), 0.0, 0.25), (whoosh(0.6), tw(0, 9) - 0.1, 0.3),
    (splash(), tw(1) + 0.3, 0.25), (scrape(), tw(2) + 0.1, 0.5), (scrape(), tw(2) + 0.6, 0.5), (scrape(), tw(2) + 1.1, 0.5),
    (whoosh(1.0), tw(4), 0.3), (cheer(1.4), tw(5), 0.35), (boom(), tw(7), 0.6), (whoosh(0.8), tw(7), 0.5),
    (slide(400, 1400, 0.8), tw(8), 0.25), (bubbles(2.4), tw(8, 5), 0.6), (slide(900, 150, 1.0), tw(9) + 0.2, 0.45),
    (plink(), tw(10) + 0.3, 0.4), (plink(), tw(10) + 0.8, 0.35),
    (knock(), tw(11) + 0.6, 0.9), (knock(), tw(11) + 0.8, 0.9), (knock(), tw(11) + 1.0, 0.9),
    (pop(), tw(13) + 0.2, 0.4), (kaching(), tw(14) + 0.3, 0.6), (kaching(), tw(15) + 0.5, 0.6), (kaching(), tw(15) + 1.2, 0.5),
    (whoosh(1.4), tw(17), 0.45), (trombone(), tw(18) + 0.1, 0.5), (kaching(), tw(19) + 0.6, 0.35),
]
C["wish"] = lambda: [
    (shimmer(1.4), 0.0, 0.3), (cheer(1.2), tw(0, 8), 0.3),
    (plink(), tw(1) + 0.85, 0.6), (splash(), tw(1) + 0.9, 0.45),
    (pop(), tw(2) + 0.1, 0.5), (splash(), tw(2, 5), 0.9), (slide(300, 1300, 0.8), tw(3) + 0.5, 0.4),
    (jet(2.0), tw(4), 0.4), (jet(1.6), tw(4, 5), 0.3), (whoosh(0.8), tw(5), 0.3),
    (plink(), tw(6) + 0.85, 0.6), (splash(), tw(6) + 0.9, 0.45), (crickets(1.6), tw(7), 0.9),
    (slide(900, 500, 0.3), tw(9), 0.3), (splash(), tw(10) + 0.7, 0.5), (plink(), tw(13, 6) + 0.2, 0.6),
    (shimmer(1.6), tw(14), 0.5), (bell(880, 1.5), tw(15) + 0.2, 0.3), (whoosh(1.4), tw(16), 0.3),
    (shimmer(1.6), tw(17) + 0.6, 0.6), (boom(), tw(17, 5), 0.5), (cheer(1.8), tw(17, 6), 0.5),
    (splash(), tw(18) + 0.3, 0.6), (splash(), tw(18) + 0.7, 0.5), (slide(200, 1600, 1.0), tw(19), 0.35),
    (jet(1.9), tw(20), 0.6), (jet(1.6), tw(20) + 0.2, 0.4), (jet(1.6), tw(21), 0.4), (splash(), tw(21) + 0.5, 0.4), (cheer(1.5), tw(21) + 0.3, 0.35),
]

C["cows"] = lambda: [
    (moo(1.0), tw(0, 5) - 0.05, 0.5), (whoosh(0.8), 0.0, 0.4), (bell(880, 0.8), tw(0, 7), 0.25),
    (slide(1500, 300, 0.7), tw(1), 0.25), (boom(), tw(1, 4) + 0.15, 1.0), (moo(0.9), tw(1, 4) + 0.25, 0.45),
    (plink(), tw(2, 5), 0.3), (moo(0.8), tw(2, 10), 0.55),
    (clang(), tw(3) + 0.33, 0.45), (clang(), tw(3, 3) + 0.2, 0.7), (moo(0.7), tw(3, 3) + 0.25, 0.35),
    (clang(), tw(4, 3) + 0.2, 0.55), (clang(), tw(4, 3) + 0.32, 0.5),
    (knock(), tw(5, 6) + 0.18, 1.0), (boom(), tw(5, 6) + 0.18, 0.5),
    (boing(), tw(6, 4) + 0.05, 0.6), (boing(), tw(6, 4) + 0.5, 0.5), (boing(), tw(6, 4) + 0.95, 0.4),
    (crickets(1.6), tw(7), 0.8), (trombone(), tw(8, 3) + 0.1, 0.35),
    (slide(300, 900, 0.9), tw(10), 0.25), (moo(0.6), tw(10, 3) + 0.1, 0.4),
    (whoosh(1.0), tw(11), 0.5), (boom(), tw(11, 7) + 0.12, 1.0), (whoosh(0.6), tw(11, 7) + 0.1, 0.6),
    (shimmer(1.2), tw(12, 3), 0.35), (cheer(1.8), tw(15), 0.55), (kaching(), tw(15, 2), 0.5),
    (moo(0.9), tw(16, 4), 0.3), (knock(), tw(17, 3) + 0.35, 1.0), (bell(660, 0.8), tw(17, 3) + 0.36, 0.3),
    (whoosh(1.4), tw(18), 0.45), (cheer(1.4), tw(18, 5), 0.3), (boing(), tw(18, 6) + 0.25, 0.5),
    (trombone(), tw(19) + 0.25, 0.5),
]
C["banana"] = lambda: [
    (bigpop(), tw(0, 9) + 0.06, 0.9), (shimmer(0.9), tw(0, 12), 0.25),
    (bigpop(), tw(1, 3) + 0.05, 0.9), (plink(), tw(2, 7), 0.4),
    (scratch(), tw(4, 5) + 0.1, 0.6), (crickets(1.0), tw(4, 7), 0.9),
    (cheer(1.2), tw(5), 0.55), (whoosh(0.5), tw(5), 0.4), (plink(), tw(6, 3), 0.5), (whoosh(0.7), tw(6, 4), 0.3),
    (bell(990, 0.6), tw(8, 4), 0.25), (scratch(), tw(9, 2), 0.35),
    (bigpop(), tw(10) + 0.05, 1.0), (trombone(), tw(11) + 0.1, 0.3),
    (cheer(1.0), tw(12), 0.35), (bigpop(), tw(13) + 0.05, 1.0), (bigpop(), tw(15) + 0.05, 1.0),
    (bigpop(), tw(17, 0) + 0.04, 0.9), (bigpop(), tw(17, 1) + 0.04, 0.9), (bigpop(), tw(17, 2) + 0.04, 0.9), (bigpop(), tw(17, 3) + 0.04, 0.9), (bigpop(), tw(17, 4) + 0.04, 1.0),
    (crickets(1.6), tw(18), 0.8), (bell(520, 1.2), tw(18, 5), 0.2),
    (slide(300, 700, 0.4), tw(19, 2), 0.3), (bell(1200, 0.5), tw(19, 2), 0.2), (trombone(), tw(19, 7) + 0.3, 0.4),
]

C["hypergamy"] = lambda: [
    (shimmer(1.2), 0.0, 0.3), (scratch(), tw(0, 4), 0.5), (knock(), tw(0, 4) + 0.05, 0.6),
    (kaching(), tw(1) + 0.2, 0.4), (crickets(1.2), tw(1, 4), 0.8),
    (shimmer(1.0), tw(2, 5), 0.3), (bell(1200, 0.6), tw(2, 8), 0.35),
    (trombone(), tw(3) + 0.2, 0.4), (bubbles(2.0), tw(4), 0.35), (splash(), tw(4, 5), 0.3),
    (bell(880, 0.8), tw(5, 3), 0.35), (plink(), tw(5, 3) + 0.15, 0.4), (slide(300, 900, 0.5), tw(5, 5), 0.3),
    (shimmer(1.6), tw(7), 0.55), (cheer(1.4), tw(7), 0.3), (plink(), tw(8, 9), 0.5), (shimmer(0.8), tw(8, 9), 0.3),
    (pop(), tw(9) + 0.3, 0.4), (kaching(), tw(9, 5), 0.3), (trombone(), tw(9, 6) + 0.35, 0.35),
    (boom(), tw(10, 4) + 0.05, 0.6), (whoosh(0.6), tw(10, 4), 0.5),
    (knock(), tw(11, 2), 0.9), (knock(), tw(11, 2) + 0.15, 0.9), (kaching(), tw(11, 3), 0.4), (pop(), tw(11, 6), 0.3), (pop(), tw(11, 7), 0.3), (pop(), tw(11, 8), 0.3),
    (shimmer(1.0), tw(12, 3), 0.3), (jet(2.2), tw(13), 0.8), (boom(), tw(13, 4) + 0.05, 0.8), (scrape(), tw(13, 4) + 0.1, 0.6), (jet(1.6), tw(13, 6), 0.5),
    (crickets(1.4), tw(14), 0.8), (shimmer(1.6), tw(15, 5), 0.5), (shimmer(1.6), tw(16), 0.6), (bell(1320, 1.4), tw(16) + 0.1, 0.3),
    (cheer(0.6), tw(17, 3), 0.6), (whoosh(0.5), tw(17, 3), 0.5), (bell(660, 1.2), tw(18), 0.35), (cheer(1.6), tw(18), 0.5), (shimmer(1.2), tw(18, 2), 0.3),
    (trombone(), tw(19) + 0.3, 0.45),
]

C["hole"] = lambda: [
    (hum(tw(18, 6) + 0.1), 0.0, 0.32), (hum(tw(18, 6) - tw(17) + 0.1), tw(17), 0.4),
    (whoosh(1.4), 0.0, 0.35), (whoosh(1.4), tw(1, 5), 0.5), (shimmer(1.0), tw(3, 7), 0.25), (boom(), tw(5, 9), 0.4),
    (cheer(1.6), tw(6), 0.2), (bell(660, 1.0), tw(6, 6), 0.15), (plink(), tw(7, 7), 0.3), (plink(), tw(8, 5), 0.3),
    (flap(1.0), tw(9, 5), 0.35), (cheer(1.0), tw(9, 7), 0.3),
    (slide(1600, 500, 1.6), tw(10, 3) - 0.2, 0.18), (whoosh(1.2), tw(10, 3), 0.35), (pop(), tw(11), 0.3),
    (shimmer(1.4), tw(13, 6), 0.35), (steps(2.2), tw(14, 3), 0.8), (steps(3.0, 6), tw(15), 0.8), (whoosh(0.4), tw(15, 0), 0.3), (whoosh(0.4), tw(15, 1), 0.3), (whoosh(0.4), tw(15, 2), 0.3),
    (bell(880, 0.6), tw(18, 3), 0.4), (slide(300, 40, 1.4), tw(18, 6), 0.5), (tick(), tw(19), 0.6), (tick(), tw(19) + 0.5, 0.6), (tick(), tw(19) + 1.0, 0.6), (tick(), tw(19) + 1.5, 0.6),
    (scrape(), tw(20), 0.5), (whoosh(1.2), tw(20) + 0.4, 0.6), (shimmer(1.6), tw(21), 0.6),
    (breeze(tw(26) - tw(21)), tw(21), 0.55), (crickets(1.6), tw(23), 0.3), (cheer(1.2), tw(23, 2), 0.25),
    (bell(520, 1.0), tw(25), 0.25), (zipper(1.0), tw(26), 0.9), (boom(), tw(27, 7), 0.45), (boom(), tw(28, 3), 0.7), (bell(330, 2.0), tw(29), 0.45),
    (shimmer(1.4), tw(30), 0.3), (plink(), tw(31), 0.4), (trombone(), tw(32) + 0.6, 0.35),
]

C["aura"] = lambda: [
    (shimmer(1.4), 0.0, 0.35), (shimmer(1.0), tw(0, 6), 0.4), (kaching(), tw(1) + 0.6, 0.35), (kaching(), tw(1, 5) + 0.5, 0.35),
    (whoosh(0.6), tw(2), 0.4), (shimmer(1.2), tw(2) + 0.8, 0.5), (bell(1320, 0.8), tw(2, 7), 0.3),
    (scrape(), tw(3) + 0.3, 0.5), (boom(), tw(3) + 0.5, 0.4), (trombone(), tw(3, 5), 0.35), (shimmer(1.6), tw(4, 6), 0.35),
    (crickets(1.2), tw(5, 4), 0.5), (knock(), tw(6, 3) + 0.5, 0.9), (pop(), tw(6, 3) + 0.52, 0.3),
    (click(), tw(7), 0.9), (bell(880, 0.4), tw(7) + 0.05, 0.2), (tick(), tw(8, 10), 0.5), (trombone(), tw(9) + 0.1, 0.3),
    (hum(tw(21) - tw(11)), tw(11), 0.35), (siren(1.6), tw(11, 4), 0.25), (boom(), tw(12), 0.6), (scratch(), tw(12), 0.4), (boom(), tw(12, 2), 0.5),
    (whoosh(1.6), tw(13), 0.5), (whoosh(1.2), tw(14), 0.45), (knock(), tw(15) + 0.4, 0.9), (cheer(1.0), tw(16), 0.25),
    (steps(2.0, 3.5), tw(17), 0.6), (steps(1.6, 3.5), tw(19), 0.6), (tick(), tw(19, 4), 0.6), (scrape(), tw(20, 2) + 0.15, 0.7),
    (boom(), tw(21), 1.0), (whoosh(1.2), tw(21), 0.8), (slide(200, 1800, 2.0), tw(22), 0.4), (shimmer(1.6), tw(22, 6), 0.6),
    (kaching(), tw(23), 0.6), (bell(1320, 1.4), tw(23) + 0.2, 0.3), (shimmer(1.6), tw(24), 0.4), (slide(700, 400, 0.6), tw(24, 6) + 0.2, 0.3),
    (shimmer(2.0), tw(26), 0.6), (whoosh(1.4), tw(26), 0.5), (cheer(1.6), tw(27), 0.45), (pop(), tw(28) + 1.0, 0.3), (pop(), tw(28) + 1.2, 0.3),
    (cheer(1.4), tw(29), 0.25), (bell(660, 1.0), tw(30), 0.25), (cheer(2.0), tw(31), 0.6), (shimmer(1.6), tw(31) + 0.3, 0.4),
]

def hiss(d=0.7):
    t = T(d); return (smooth(noise(d), 2) - smooth(noise(d), 8)) * np.minimum(1, t / 0.05) * np.exp(-t / (d * 0.6)) * 1.4
C["huss"] = lambda: [
    (bubbles(1.6), 0.0, 0.2), (pop(), tw(0, 5), 0.3), (shimmer(0.8), tw(0, 6), 0.3),
    (boom(), tw(1, 0), 0.5), (hiss(), tw(1, 0), 0.5), (boom(), tw(1, 1), 0.5), (hiss(), tw(1, 1), 0.5), (boom(), tw(1, 2), 0.6), (hiss(), tw(1, 2), 0.5),
    (hiss(1.0), tw(2, 3), 0.5), (whoosh(0.8), tw(3, 6), 0.4), (crickets(1.2), tw(4, 8), 0.35), (bell(990, 0.6), tw(4, 3), 0.3),
    (slide(500, 900, 0.3), tw(5, 7), 0.35), (slide(900, 500, 0.3), tw(5, 7) + 0.3, 0.35),
    (knock(), tw(6) + 0.85, 0.9), (knock(), tw(6, 7) + 0.0, 0.8), (knock(), tw(6, 7) + 0.32, 0.8), (knock(), tw(6, 7) + 0.64, 0.8),
    (crickets(1.6), tw(7), 0.4), (jet(2.4), tw(8), 0.25), (whoosh(1.0), tw(8, 7), 0.4),
    (boom(), tw(9), 0.6), (hiss(), tw(9), 0.6), (whoosh(1.2), tw(10), 0.4), (bell(523, 1.4), tw(10, 8), 0.35), (boom(), tw(11), 0.6), (hiss(), tw(11), 0.6),
    (crickets(1.2), tw(12), 0.5), (slide(900, 120, 0.9), tw(13, 4), 0.5), (boom(), tw(13, 6), 0.4), (siren(1.6), tw(15), 0.25), (cheer(1.4), tw(15), 0.45),
    (cheer(0.6), tw(16), 0.6), (trombone(), tw(16, 3), 0.35), (shimmer(1.6), tw(17, 8), 0.4), (whoosh(1.0), tw(18, 8), 0.35), (hiss(1.0), tw(18, 10), 0.4),
    (boom(), tw(19, 0), 0.6), (hiss(), tw(19, 0), 0.5), (boom(), tw(19, 1), 0.6), (cheer(0.6), tw(19, 1), 0.4), (boom(), tw(19, 2), 0.7), (cheer(1.2), tw(19, 2), 0.6),
    (cheer(1.6), tw(21), 0.5), (hiss(1.4), tw(21), 0.4), (scrape(), tw(22), 0.4), (whoosh(1.6), tw(23), 0.6), (hiss(), tw(24) + 0.3, 0.5),
    (kaching(), tw(25), 0.25), (plink(), tw(25) + 0.3, 0.3), (plink(), tw(25) + 0.6, 0.3), (crickets(1.2), tw(26), 0.5), (hiss(1.2), tw(27), 0.4),
]

def taps(n=3, gap=0.18):
    s = np.zeros(int((n * gap + 0.3) * SR))
    for k in range(n):
        c = knock() * 0.8; cl = click(); c[:min(len(c), len(cl))] += cl[:min(len(c), len(cl))] * 0.3; i = int(k * gap * SR); s[i:i + len(c)] += c[: len(s) - i]
    return s
C["knocker"] = lambda: [
    (crickets(3.0), 0.0, 0.35), (taps(3), tw(0, 5), 0.8), (trombone(), tw(1, 5), 0.25), (cheer(1.0), tw(1, 5), 0.35),
    (crickets(2.0), tw(2), 0.3), (taps(2), tw(2, 9), 0.6), (bell(660, 1.2), tw(4), 0.25), (steps(1.6, 3), tw(4, 4), 0.5),
    (taps(1), tw(5, 0), 0.9), (taps(1), tw(5, 1), 0.9), (taps(1), tw(5, 2), 0.9), (taps(1), tw(6), 0.9), (kaching(), tw(6, 7), 0.3),
    (tick(), tw(7, 9), 0.6), (taps(1), tw(7, 9) + 0.35, 0.9), (taps(8, 0.08), tw(8), 0.7), (bell(990, 0.5), tw(8, 3), 0.3),
    (pop(), tw(10) + 0.1, 0.6), (pop(), tw(10) + 0.25, 0.6), (pop(), tw(10) + 0.4, 0.6), (kaching(), tw(11, 9), 0.3), (bell(1320, 0.4), tw(12), 0.4), (bell(1320, 0.4), tw(12) + 0.15, 0.4),
    (crickets(1.2), tw(13), 0.4), (plink(), tw(14), 0.5), (trombone(), tw(14, 3), 0.3),
    (whoosh(1.6), tw(15, 8), 0.4), (boom(), tw(15, 9), 0.7), (slide(900, 80, 0.8), tw(16), 0.5), (snore(1.6), tw(17), 0.6),
    (bell(523, 1.4), tw(18), 0.35), (slide(300, 900, 0.8), tw(19), 0.35),
    (taps(1), tw(20, 0), 0.9), (taps(1), tw(20, 1), 0.9), (taps(1), tw(20, 2), 0.9), (taps(1), tw(20, 3), 0.9), (taps(1), tw(20, 4), 0.9), (whoosh(1.0), tw(20, 5), 0.5),
    (pop(), tw(21) + 0.1, 0.6), (pop(), tw(21) + 0.22, 0.6), (pop(), tw(21) + 0.34, 0.6), (pop(), tw(21, 3) + 0.25, 0.6),
    (cheer(2.0), tw(22), 0.55), (shimmer(1.4), tw(23), 0.4), (snore(1.4), tw(25), 0.5), (taps(2), tw(26), 0.9),
]

C["higher"] = lambda: [
    (shimmer(1.2), 0.0, 0.3), (bell(660, 1.0), tw(0, 6), 0.35), (slide(400, 1200, 0.6), tw(1, 5), 0.3), (slide(300, 1600, 0.9), tw(2, 6), 0.4),
    (whoosh(1.0), tw(3), 0.3), (knock(), tw(4, 2), 0.5), (knock(), tw(4, 5), 0.5), (jet(1.4), tw(5), 0.3), (shimmer(1.0), tw(5, 9), 0.35),
    (bell(523, 1.2), tw(6, 7), 0.3), (shimmer(0.8), tw(6, 13), 0.3), (shimmer(1.0), tw(7, 6), 0.3),
    (crickets(1.6), tw(8, 3), 0.4), (trombone(), tw(10, 4), 0.35), (scrape(), tw(11, 4), 0.6), (boom(), tw(11, 4) + 0.45, 0.6),
    (whoosh(1.2), tw(12, 3), 0.7), (boom(), tw(12, 3) + 0.55, 0.5), (boing(), tw(13), 0.6), (boing(), tw(13) + 0.98, 0.6), (siren(1.2), tw(13, 4), 0.35), (tick(), tw(13, 4), 0.5),
    (steps(1.4, 6), tw(15), 0.6), (steps(1.0, 6), tw(16, 0), 0.6), (steps(1.0, 6), tw(16, 2), 0.6), (steps(1.0, 6), tw(16, 4), 0.6), (boom(), tw(17, 9), 0.4),
    (shimmer(1.6), tw(18, 7), 0.5), (bell(1320, 1.0), tw(20), 0.35), (kaching(), tw(20, 5), 0.3), (shimmer(1.4), tw(21), 0.35),
    (boom(), tw(22), 0.4), (scratch(), tw(23), 0.3), (steps(1.6, 7), tw(24), 0.6), (trombone(), tw(24) + 0.4, 0.3),
]

def note(m): return 440 * 2 ** ((m - 69) / 12)
def beat(bpm, dur, style='pop', root=45, scale=(0, 3, 5, 7, 10), lead=True):
    n = int(dur * SR); x = np.zeros(n); spb = 60 / bpm; r = np.random.default_rng(int(bpm * 7 + root))
    def put(sig, tt, g=1.0):
        i = int(tt * SR); j = min(n, i + len(sig))
        if 0 <= i < n: x[i:j] += sig[: j - i] * g
    kick = lambda: osc(np.linspace(130, 42, int(0.22 * SR))) * env(T(0.22), 0.002, 0.12)
    snare = lambda: smooth(noise(0.18), 2) * env(T(0.18), 0.001, 0.05) * 0.7 + np.sin(2 * np.pi * 190 * T(0.18)) * env(T(0.18), 0.001, 0.04) * 0.4
    hat = lambda: (noise(0.05) - smooth(noise(0.05), 3)) * env(T(0.05), 0.001, 0.012) * 0.5
    def tone(f, d, kind='saw'):
        t = T(d); ph = f * t
        w = (2 * (ph % 1) - 1) if kind == 'saw' else (np.sign(np.sin(2 * np.pi * ph)) if kind == 'sq' else np.sin(2 * np.pi * ph))
        return w * np.minimum(1, t / 0.01) * np.exp(-t / (d * 0.6))
    steps = int(dur / (spb / 4)) + 1; prog = [0, 5, 3, 4] if style != 'chill' else [0, 3, 5, 3]
    mel = [scale[int(r.integers(len(scale)))] + 12 * int(r.integers(0, 2)) for _ in range(16)]
    for k in range(steps):
        tt = k * spb / 4; b = k // 4; bar = (k // 16) % 4; deg = prog[bar]
        if style in ('pop', 'trap', 'max', 'arab'):
            if k % 4 == 0 and (style != 'trap' or k % 8 in (0, 6)): put(kick(), tt, 1.0)
            if k % 8 == 4: put(snare(), tt, 0.8)
            if style == 'trap' or k % 2 == 0: put(hat(), tt, 0.5 if k % 2 else 0.3)
            if k % 2 == 0: put(tone(note(root + scale[deg % len(scale)]), spb / 2, 'sq') * 0.35, tt, 1.0)
            if lead and k % 2 == 0: put(tone(note(root + 24 + mel[k % 16]), spb / 2.2, 'saw' if style != 'arab' else 'sq') * 0.22, tt, 1.0)
        elif style == 'chill':
            if k % 8 == 0: put(kick() * 0.6, tt)
            if k % 8 == 4: put(snare() * 0.4, tt)
            if k % 4 == 2: put(hat() * 0.6, tt)
            if k % 8 == 0: [put(tone(note(root + 12 + scale[(deg + q) % len(scale)]), spb * 2, 'sine') * 0.22, tt) for q in (0, 2, 4)]
            if lead and k % 3 == 0: put(tone(note(root + 24 + mel[k % 16]), spb, 'sine') * 0.18, tt)
    x *= np.minimum(1, T(dur) / 0.05) * np.minimum(1, (dur - T(dur)) / 0.15)
    return x
def seg(a, b): return max(0.2, b - a)
C["trend"] = lambda: [
    (beat(128, seg(0, tw(1)), 'max', 45), 0.0, 0.42),
    (beat(120, seg(tw(1), tw(3)), 'pop', 47, (0, 2, 4, 7, 9)), tw(1), 0.42), (bell(880, 0.4), tw(2, 0), 0.5), (bell(988, 0.4), tw(2, 1), 0.5),
    (beat(88, seg(tw(3), tw(4)), 'chill', 45, (0, 2, 4, 7, 9)), tw(3), 0.5),
    (beat(100, seg(tw(4), tw(5)), 'arab', 50, (0, 1, 4, 5, 7, 8, 11)), tw(4), 0.42), (kaching(), tw(4, 5) + 0.2, 0.4),
    (crickets(seg(tw(5), tw(6))), tw(5), 0.5),
    (beat(130, seg(tw(6), tw(7)), 'trap', 43), tw(6), 0.45), (bell(1320, 0.6), tw(6, 4), 0.4),
    (beat(140, seg(tw(7), tw(10)), 'pop', 48, (0, 2, 4, 5, 7, 9, 11)), tw(7), 0.3), (siren(1.2), tw(10), 0.3), (bell(523, 0.8), tw(10, 6), 0.35),
    (slide(600, 80, 1.0), tw(11, 4), 0.5), (crickets(seg(tw(11), tw(14, 9))), tw(11), 0.5),
    (beat(84, seg(tw(14, 9), tw(15)), 'chill', 48), tw(14, 9), 0.45),
    (beat(128, seg(tw(15), tw(18)), 'max', 45), tw(15), 0.55), (cheer(2.0), tw(16), 0.5), (shimmer(1.2), tw(17), 0.4),
    (beat(110, seg(tw(18), D['duration'] + 0.8), 'pop', 52, (0, 2, 3, 7, 8)), tw(18), 0.4),
]

def piano(dur, root=60, prog=((0, 4, 7), (9, 12, 16), (5, 9, 12), (7, 11, 14)), spb=0.75):
    n = int(dur * SR); x = np.zeros(n); k = 0; tt = 0.0
    while tt < dur:
        ch = prog[k % len(prog)]
        for j, iv in enumerate(ch):
            t = T(1.6); f = 440 * 2 ** ((root + iv - 69) / 12); s_ = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t / 0.9) * np.minimum(1, t / 0.005)
            i = int((tt + j * 0.12) * SR); jj = min(n, i + len(s_))
            if i < n: x[i:jj] += s_[: jj - i] * 0.25
        tt += spb * 2; k += 1
    return x * np.minimum(1, T(dur) / 0.3) * np.minimum(1, (dur - T(dur)) / 0.5)
C["nostalgia"] = lambda: [
    (beat(96, seg(0, tw(2)), 'chill', 48), 0.0, 0.4),
    (beat(120, seg(tw(2), tw(3)), 'pop', 50, (0, 2, 4, 7, 9)), tw(2), 0.38), (whoosh(0.5), tw(2, 6) + 0.1, 0.4), (knock(), tw(2, 6) + 0.75, 0.9), (cheer(0.8), tw(2, 6) + 0.8, 0.35),
    (beat(110, seg(tw(3), tw(4)), 'pop', 52, (0, 3, 5, 7, 10)), tw(3), 0.36), (jet(1.4), tw(3, 6), 0.15),
    (beat(132, seg(tw(4), tw(5)), 'max', 45), tw(4), 0.38), (knock(), tw(4, 10), 0.4), (knock(), tw(4, 10) + 0.2, 0.4), (knock(), tw(4, 10) + 0.4, 0.4),
    (crickets(seg(tw(5), tw(6))), tw(5), 0.3), (piano(seg(tw(5), tw(6)), 57), tw(5), 0.35), (boom(), tw(5, 15), 0.4),
    (beat(104, seg(tw(6), tw(7)), 'chill', 53, (0, 2, 4, 7, 9)), tw(6), 0.45), (splash(), tw(6, 8), 0.4),
    (beat(128, seg(tw(7), tw(8)), 'max', 47), tw(7), 0.45), (whoosh(1.4), tw(7), 0.5), (cheer(1.6), tw(7, 5), 0.5),
    (crickets(seg(tw(8), tw(10))), tw(8), 0.4),
    (scratch(), tw(10, 4), 0.6), (boom(), tw(10, 4), 0.4), (beat(150, seg(tw(11), tw(12)), 'trap', 44), tw(11), 0.4), (siren(1.4), tw(11), 0.2),
    (cheer(1.6), tw(13), 0.45),
    (piano(seg(tw(14), D['duration'] + 0.8), 60), tw(14), 0.55), (shimmer(1.6), tw(17), 0.35), (cheer(2.0), tw(17) + 0.3, 0.3), (jet(1.6), tw(18), 0.12),
]

C["tuesday"] = lambda: [
    (piano(seg(0, tw(9)), 57, ((0, 3, 7), (8, 12, 15), (5, 8, 12), (7, 11, 14)), 0.9), 0.0, 0.32),
    (bell(660, 1.2), tw(2), 0.3), (knock(), tw(2, 5) + 0.9, 0.9), (pop(), tw(2, 5) + 0.92, 0.4), (smoke_ := whoosh(1.0), tw(3), 0.2), (crickets(0.8), tw(3) + 0.6, 0.2),
    (splash(), tw(4) + 0.75, 0.3), (trombone(), tw(4, 7), 0.25), (scrape(), tw(7) + 0.1, 0.5), (whoosh(0.6), tw(7, 4), 0.3), (scrape(), tw(8) + 0.2, 0.3),
    (beat(96, seg(tw(9), tw(10)), 'chill', 50), tw(9), 0.35), (shimmer(1.0), tw(9, 10), 0.4),
    (piano(seg(tw(10), D['duration'] + 0.8), 52, ((0, 3, 7), (5, 8, 12), (-2, 3, 7), (-4, 0, 3)), 1.0), tw(10), 0.4), (crickets(seg(tw(10), tw(12))), tw(10), 0.4),
    (scrape(), tw(11) + 0.2, 0.3), (boom(), tw(13), 0.35), (bell(330, 2.0), tw(14, 7), 0.35),
    (tick(), tw(17), 0.6), (tick(), tw(17) + 0.5, 0.6), (tick(), tw(17) + 1.0, 0.6), (tick(), tw(17) + 1.5, 0.6),
    (bell(523, 2.5), tw(19, 12) + 0.6, 0.6), (bell(262, 2.5), tw(19, 12) + 0.6, 0.5), (boom(), tw(19, 12) + 0.6, 0.6),
]

def chant(d=2.0):
    t = T(d); f = 110 * (1 + 0.02 * np.sin(2 * np.pi * 0.5 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * ph) / k * (1.6 if k in (3, 4) else 1) for k in range(1, 9)); return np.tanh(x * 0.6) * (0.6 + 0.4 * np.sin(2 * np.pi * 1.2 * t) ** 2) * np.minimum(1, t / 0.3) * np.minimum(1, (d - t) / 0.4) * 0.5
C["forest"] = lambda: [
    (crickets(seg(0, tw(5))), 0.0, 0.12), (beat(92, seg(0, tw(5)), 'chill', 50, (0, 2, 4, 7, 9)), 0.0, 0.3), (steps(2.0, 3), tw(1), 0.3), (bell(990, 0.5), tw(2), 0.3),
    (trombone(), tw(3, 6), 0.3), (slide(800, 200, 0.6), tw(4, 3), 0.3), (whoosh(0.8), tw(4, 5), 0.3),
    (chant(seg(tw(5), tw(9))), tw(5), 0.55), (piano(seg(tw(5), tw(12)), 50, ((0, 3, 7), (-4, 0, 3), (-2, 2, 5), (-5, -1, 3)), 1.0), tw(5), 0.25),
    (shimmer(1.0), tw(10), 0.4), (bell(523, 1.6), tw(10), 0.3), (steps(1.8, 7), tw(11), 0.5),
    (beat(96, seg(tw(12), tw(13)), 'chill', 50), tw(12), 0.3), (shimmer(0.9), tw(12, 8), 0.35),
    (crickets(seg(tw(13), tw(20))), tw(13), 0.45), (piano(seg(tw(13), tw(17)), 47, ((0, 3, 7), (1, 5, 8), (-2, 3, 7), (-1, 2, 6)), 1.1), tw(13), 0.35), (chant(seg(tw(14), tw(17))), tw(14), 0.4),
    (boom(), tw(17), 1.0), (cheer(0.6), tw(17), 0.5), (whoosh(1.6), tw(18), 0.6), (steps(1.6, 9), tw(18), 0.5),
    (piano(seg(tw(19), tw(22)), 55, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.9), tw(19), 0.35), (shimmer(1.4), tw(20), 0.35),
    (bell(330, 2.0), tw(22) + 0.3, 0.4), (chant(1.6), tw(23) + 1.0, 0.3),
]

C["scratch"] = lambda: [
    (beat(96, seg(0, tw(5)), 'chill', 50, (0, 2, 4, 7, 9)), 0.0, 0.3), (scrape(), tw(1, 6), 0.4), (scrape(), tw(1, 11), 0.4), (bell(660, 0.8), tw(2, 5), 0.25), (trombone(), tw(3, 5), 0.25),
    (piano(seg(tw(5), tw(9)), 52, ((0, 3, 7), (-4, 0, 3), (-2, 2, 5), (-5, -1, 3)), 1.0), tw(5), 0.3), (knock(), tw(6) + 0.62, 0.9), (boom(), tw(6, 8), 0.5), (splash(), tw(7) + 0.35, 0.6), (cheer(0.6), tw(8, 8), 0.3),
    (crickets(seg(tw(9), tw(11))), tw(9), 0.35), (scrape(), tw(9, 3), 0.5), (scrape(), tw(9, 6), 0.5), (scrape(), tw(9, 7) + 0.2, 0.5), (scrape(), tw(9, 7) + 0.4, 0.5), (scrape(), tw(9, 7) + 0.6, 0.5), (boom(), tw(10, 5), 0.3),
    (piano(seg(tw(11), tw(16)), 48, ((0, 3, 7), (5, 8, 12), (3, 7, 10), (2, 5, 8)), 1.1), tw(11), 0.35), (shimmer(0.9), tw(11), 0.3),
    (piano(seg(tw(16), D['duration'] + 0.8), 55, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.9), tw(16), 0.45), (shimmer(2.0), tw(17), 0.5), (shimmer(1.6), tw(17) + 1.0, 0.4), (cheer(1.8), tw(18), 0.4), (pop(), tw(18, 9), 0.4),
]

C["views"] = lambda: [
    (beat(124, seg(0, tw(10)), 'pop', 45, (0, 3, 5, 7, 10)), 0.0, 0.3), (shimmer(1.6), 0.4, 0.45), (bell(880, 1.0), 0.1, 0.25), (kaching(), tw(2), 0.35), (cheer(1.2), tw(2, 2), 0.25), (plink(), tw(3), 0.3), (trombone(), tw(4, 2), 0.25),
    (pop(), tw(5), 0.3), (bell(660, 0.6), tw(6, 4), 0.2), (kaching(), tw(7), 0.35), (hum(seg(tw(9), tw(10))), tw(9), 0.3),
    (siren(seg(tw(10), tw(12))), tw(10), 0.2), (scrape(), tw(10, 4), 0.5), (whoosh(1.2, False), tw(11), 0.5),
    (beat(140, seg(tw(12), tw(19)), 'trap', 41, (0, 1, 5, 7, 8)), tw(12), 0.3),
    *[(boom(), tw(12) + 0.3 + i * 0.28, 0.75) for i in range(5)], *[(clang(), tw(12) + 0.32 + i * 0.28, 0.25) for i in range(5)],
    (boom(), tw(13, 6) + 2.0, 0.6), (whoosh(0.5), tw(14), 0.4), (steps(seg(tw(15, 3), tw(16)), 7), tw(15, 3), 0.4),
    (boom(), tw(16) + 0.75, 0.8), (boom(), tw(17) + 0.95, 0.8), (whoosh(0.9), tw(18), 0.4), (taps(6, 0.2), tw(18, 2), 0.4), (clang(), tw(18, 10) + 0.25, 0.6), (bigpop(), tw(18, 10) + 0.27, 0.5),
    (shimmer(2.0), tw(19), 0.5), (crickets(seg(tw(19, 2), tw(21))), tw(19, 2), 0.35),
    (piano(seg(tw(21), D['duration'] + 0.8), 55, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (9, 12, 16)), 0.8), tw(21), 0.4), (shimmer(1.6), tw(22), 0.45), (cheer(2.0), tw(22) + 1.2, 0.35), (kaching(), tw(22, 10), 0.3), (pop(), tw(23, 8), 0.5),
]

C["sleeper"] = lambda: [
    (beat(92, seg(0, tw(9)), 'chill', 50, (0, 2, 4, 7, 9)), 0.0, 0.3), (shimmer(1.2), 0.2, 0.3), (kaching(), tw(1, 6), 0.4), (whoosh(1.2), tw(2), 0.35), (snore(1.2), tw(3, 4), 0.35),
    (slide(500, 120, 1.2), tw(4, 4), 0.35), (pop(), tw(4, 8), 0.4), (boom(), tw(5) + 0.45, 0.6), (clang(), tw(5, 8), 0.5), (bell(880, 1.0), tw(6, 3), 0.25), (shimmer(1.4), tw(6, 3), 0.3),
    (boing(0.6), tw(7, 7), 0.3), (whoosh(0.5), tw(8) + 0.2, 0.4), (splash(), tw(8) + 0.95, 0.8), (trombone(), tw(8, 2), 0.3),
    (hum(seg(tw(9), tw(13))), tw(9), 0.35), (crickets(seg(tw(9), tw(15))), tw(9), 0.25), (taps(8, 0.12), tw(12, 4), 0.45), (bell(1200, 0.3), tw(12, 4), 0.2), (bell(1200, 0.3), tw(12, 4) + 0.4, 0.2),
    (slide(220, 120, 1.4), tw(15, 2), 0.5), (slide(260, 140, 1.0), tw(16, 1) + 0.1, 0.4), (slide(200, 110, 1.0), tw(16, 5), 0.4), (slide(170, 90, 1.0), tw(16, 7) + 0.1, 0.4),
    (snore(2.0), tw(17, 2), 0.35), (shimmer(2.0), tw(17), 0.4),
    (piano(seg(tw(17), D['duration'] + 0.8), 55, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.9), tw(17), 0.4), (kaching(), tw(18, 4), 0.4), (cheer(1.4), tw(18), 0.25), (slide(240, 130, 1.0), tw(19, 2), 0.35), (pop(), tw(19, 5), 0.5),
]

C["slide"] = lambda: [
    (beat(118, seg(0, tw(8)), 'pop', 48, (0, 2, 4, 7, 9)), 0.0, 0.3), (splash(), 0.3, 0.3), (kaching(), tw(1), 0.4), (whoosh(1.0), tw(2, 7), 0.4), (bell(880, 0.4), tw(2, 8), 0.2), (splash(), tw(2, 10), 0.4),
    (slide(300, 200, 2.0), tw(3), 0.15), (whoosh(0.8), tw(3, 9) - 0.4, 0.4), (trombone(), tw(3, 9), 0.3), (whoosh(1.4), tw(4), 0.4), (shimmer(2.0), tw(4, 8), 0.5), (bell(1200, 1.4), tw(4, 8), 0.3),
    (boing(0.6), tw(5, 2), 0.3), (slide(200, 900, 1.6), tw(6), 0.35), (boing(0.8), tw(7), 0.3),
    (boom(), tw(8, 7), 0.5), (siren(1.0), tw(8, 9), 0.1), (cheer(1.8), tw(9), 0.35), (pop(), tw(9) + 0.4, 0.3), (hum(seg(tw(10), tw(11))), tw(10), 0.3),
    (steps(seg(tw(11), tw(12)), 6), tw(11), 0.45), (breeze(seg(tw(12), tw(13, 2))), tw(12), 0.4),
    (beat(150, seg(tw(13), tw(15, 2)), 'trap', 45, (0, 3, 5, 7, 10)), tw(13), 0.32), (jet(seg(tw(13, 2), tw(15, 1))), tw(13, 2), 0.35), (whoosh(0.8), tw(14), 0.5), (whoosh(0.8), tw(14, 1), 0.5), (whoosh(0.8), tw(14, 2), 0.5), (flap(1.2), tw(14, 7), 0.4),
    (boom(), tw(15, 1) + 0.38, 0.9), (splash(), tw(15, 1) + 0.38, 1.0), (crickets(seg(tw(16), tw(17))), tw(16), 0.4),
    (splash(), tw(17), 0.5), (bell(880, 1.0), tw(17, 4), 0.3), (cheer(2.2), tw(17, 8), 0.5),
    (piano(seg(tw(18), D['duration'] + 0.8), 55, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (9, 12, 16)), 0.8), tw(18), 0.4), (whoosh(1.2), tw(18), 0.3), (splash(), tw(18) + 1.0, 0.3), (splash(), tw(18) + 1.8, 0.3), (whoosh(1.0), tw(18, 7), 0.4), (pop(), tw(19), 0.5),
]

C["school"] = lambda: [
    (beat(100, seg(0, tw(7)), 'chill', 50, (0, 2, 4, 7, 9)), 0.0, 0.28), (bell(660, 1.0), tw(0, 8), 0.3), (steps(0.8, 8), tw(1), 0.4), (jet(1.2), tw(1, 2), 0.3), (taps(6, 0.08), tw(1, 4), 0.35), (pop(), tw(1, 6), 0.3),
    (steps(1.2, 4.5), tw(2, 5), 0.3), (cheer(1.0), tw(3, 5), 0.3), (whoosh(0.5), tw(4, 4), 0.4), (splash(), tw(4, 4) + 0.5, 0.6), (trombone(), tw(5, 1), 0.25), (taps(8, 0.1), tw(6, 3), 0.35),
    (hum(seg(tw(7), tw(11))), tw(7), 0.4), (boom(), tw(7) + 0.5, 0.5), (boom(), tw(7, 6) + 0.3, 0.4), (steps(1.6, 3), tw(8), 0.3), (siren(1.0), tw(9, 2), 0.1), (boom(), tw(10), 0.6),
    (taps(10, 0.1), tw(11, 5), 0.5), (bell(1200, 0.3), tw(11, 5), 0.25), (bell(1200, 0.3), tw(11, 5) + 0.45, 0.25), (whoosh(0.4), tw(12), 0.4), (hum(seg(tw(15), tw(16))), tw(15), 0.35), (taps(6, 0.12), tw(16), 0.35),
    (piano(seg(tw(17), D['duration'] + 0.8), 55, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.8), tw(17), 0.4), (pop(), tw(18), 0.5),
]

C["thumbs"] = lambda: [
    (beat(96, seg(0, tw(5)), 'chill', 50, (0, 3, 5, 7, 10)), 0.0, 0.28), (boom(), tw(0, 6), 0.4), (beat(124, seg(tw(2), tw(4)), 'pop', 45, (0, 3, 5, 7, 10)), tw(2), 0.18), (cheer(1.2), tw(3, 8), 0.3), (cheer(1.2), tw(4, 9), 0.25),
    (taps(4, 0.12), tw(5), 0.35), (bell(300, 0.3), tw(5, 6) + 0.1, 0.25), (trombone(), tw(6), 0.3), (hum(seg(tw(6), tw(8))), tw(6), 0.3),
    (taps(12, 0.06), tw(7, 10), 0.45), (shimmer(1.6), tw(8, 3), 0.4), (cheer(1.6), tw(8, 7), 0.35), (kaching(), tw(8, 7), 0.3), (beat(110, seg(tw(9), tw(17)), 'chill', 48, (0, 2, 4, 7, 9)), tw(9), 0.22),
    (boom(), tw(9, 5), 0.45), (pop(), tw(10), 0.3), (hiss(0.7), tw(12), 0.35), (whoosh(0.6), tw(14), 0.4), (taps(8, 0.25), tw(15), 0.3), (shimmer(1.4), tw(16, 6), 0.4),
    (piano(seg(tw(16), D['duration'] + 0.8), 55, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.8), tw(16), 0.35), (pop(), tw(17), 0.5),
] + [(bell(300, 0.3), tw(5, 6) + 0.1 + i * 0.14, 0.25) for i in range(1, 7)]

C["card"] = lambda: [
    (beat(100, seg(0, tw(9)), 'chill', 52, (0, 2, 4, 7, 9)), 0.0, 0.28), (shimmer(1.2), tw(0, 3), 0.3), (shimmer(2.0), tw(1, 6), 0.5), (bell(1200, 1.0), tw(1, 9), 0.3), (kaching(), tw(2, 5), 0.5),
    (trombone(), tw(3, 10), 0.25), (whoosh(0.6), tw(4), 0.3), (steps(1.2, 4), tw(4, 8), 0.3), (whoosh(1.0), tw(5), 0.35), (clang(), tw(5, 8), 0.3), (zipper(0.6), tw(6), 0.3),
    (shimmer(2.4), tw(7), 0.6), (bell(1400, 1.2), tw(7, 3), 0.35), (bell(1600, 1.2), tw(7, 6), 0.35), (cheer(1.4), tw(8), 0.4), (kaching(), tw(8, 2), 0.5),
    (hum(seg(tw(9), tw(11))), tw(9), 0.4), (scratch(), tw(10), 0.6), (scratch(), tw(10, 2), 0.5), (trombone(), tw(11, 1), 0.5),
    (piano(seg(tw(12), tw(14)), 50, ((0, 3, 7), (5, 8, 12), (3, 7, 10), (7, 11, 14)), 0.8), tw(12), 0.35), (shimmer(1.0), tw(13, 2), 0.4),
    (scratch(), tw(14), 0.6), (bigpop(), tw(14, 2), 0.5), (beat(118, seg(tw(14, 2), D['duration'] + 0.8), 'pop', 48, (0, 3, 5, 7, 10)), tw(14, 2), 0.25), (pop(), tw(14, 11), 0.5),
]

C["prayer"] = lambda: [
    (beat(98, seg(0, tw(1)), 'chill', 50, (0, 2, 4, 7, 9)), 0.0, 0.28), (siren(seg(tw(1), tw(3))), tw(1), 0.18), (boom(), tw(1, 1), 0.3), (boom(), tw(1, 4), 0.35), (boom(), tw(1, 7), 0.4),
    (boom(), tw(2), 0.7), (hiss(1.2), tw(2), 0.4), (boing(0.6), tw(3, 5), 0.3), (boing(0.5), tw(3, 6), 0.3), (breeze(seg(tw(4), tw(5))), tw(4), 0.3), (steps(1.6, 4), tw(5), 0.3), (bell(1200, 0.4), tw(5, 9) + 0.5, 0.3),
    (piano(seg(tw(6), tw(11)), 55, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.9), tw(6), 0.25), (taps(10, 0.15), tw(8, 7), 0.25),
    (chant(seg(tw(11), tw(13))), tw(11), 0.35), (shimmer(2.0), tw(11), 0.4), (steps(1.0, 4), tw(12, 6), 0.3), (hum(seg(tw(12, 12), tw(13))), tw(12, 12), 0.3),
    (steps(1.4, 3.5), tw(13, 6), 0.3), (boom(), tw(14), 0.4), (boing(0.5), tw(14, 1), 0.3), (shimmer(1.2), tw(14, 3), 0.35),
    (beat(118, seg(tw(14, 7), D['duration'] + 0.8), 'pop', 48, (0, 2, 4, 7, 9)), tw(14, 7), 0.25), (pop(), tw(15), 0.5),
]
C["detector"] = lambda: [
    (beat(96, seg(0, tw(3)), 'chill', 50, (0, 3, 5, 7, 10)), 0.0, 0.28), (taps(6, 0.12), tw(1), 0.3), (boom(), tw(2, 10), 0.5), (hum(seg(tw(3), tw(12))), tw(3), 0.3),
    (taps(2, 0.35), tw(3, 7), 0.4), (bell(1000, 0.4), tw(4, 2), 0.3), (bell(1000, 0.4), tw(4, 5), 0.3), (taps(14, 0.32), tw(5, 2), 0.45), (boom(), tw(6), 0.4),
    (bigpop(), tw(7), 0.4), (siren(0.5), tw(8, 3), 0.4), (cheer(1.2), tw(9), 0.25), (siren(0.4), tw(11), 0.4), (siren(0.4), tw(11, 1), 0.4), (siren(0.4), tw(11, 2), 0.4),
    (crickets(seg(tw(12), tw(13))), tw(12), 0.4), (scratch(), tw(14) + 0.3, 0.4), (scratch(), tw(14, 8) + 0.3, 0.4),
    (piano(seg(tw(15), D['duration'] + 0.8), 55, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.8), tw(15), 0.35), (pop(), tw(16), 0.5), (siren(0.6), tw(17), 0.6),
]
C["bar"] = lambda: [
    (piano(seg(0, tw(2)), 55, ((0, 4, 7), (9, 12, 16), (5, 9, 12), (7, 11, 14)), 0.8), 0.0, 0.3), (shimmer(1.2), tw(0, 3), 0.3), (trombone(), tw(1, 9), 0.3), (breeze(1.4), tw(1, 9), 0.3),
    (beat(124, seg(tw(2), tw(4)), 'pop', 45, (0, 3, 5, 7, 10)), tw(2), 0.22), (hum(seg(tw(4), tw(7))), tw(4), 0.35), (boom(), tw(5), 0.5), (boom(), tw(5, 5), 0.6), (boom(), tw(5, 7), 0.5),
    (beat(100, seg(tw(7), tw(9)), 'chill', 48, (0, 2, 4, 7, 9)), tw(7), 0.25), (boom(), tw(9), 0.5), (steps(1.2, 4), tw(9, 4), 0.3), (whoosh(0.4), tw(10), 0.5), (boom(), tw(10, 6), 0.6),
    (hum(seg(tw(11), tw(12))), tw(11), 0.45), (hiss(0.8), tw(12, 6), 0.5), (trombone(), tw(13), 0.35), (taps(3, 0.15), tw(14, 2), 0.3), (steps(2.0, 3), tw(15), 0.3),
    (piano(seg(tw(15, 9), D['duration'] + 0.8), 50, ((0, 3, 7), (5, 8, 12), (3, 7, 10), (7, 11, 14)), 0.9), tw(15, 9), 0.35), (cheer(1.0), tw(16), 0.25), (pop(), tw(17), 0.5),
]
C["buffet"] = lambda: [
    (beat(104, seg(0, tw(3)), 'chill', 52, (0, 2, 4, 7, 9)), 0.0, 0.28), (kaching(), tw(0, 14), 0.35), (bell(880, 0.6), tw(1, 9), 0.3), (cheer(1.2), tw(2, 5), 0.3),
    (boom(), tw(3, 6), 0.5), (hum(seg(tw(3), tw(10))), tw(3), 0.3), (taps(4, 0.25), tw(4, 3), 0.3), (steps(1.0, 4), tw(5), 0.3), (boom(), tw(5, 7), 0.4),
    (siren(seg(tw(6), tw(7))), tw(6), 0.25), (clang(), tw(7, 6), 0.4), (crickets(seg(tw(8, 9), tw(10))), tw(8, 9), 0.3),
    (steps(1.4, 4), tw(10), 0.35), (steps(1.6, 4), tw(10, 4), 0.35), (taps(6, 0.1), tw(11, 3), 0.35), (boom(), tw(12), 0.4), (trombone(), tw(13), 0.25),
    (taps(10, 0.08), tw(14, 6), 0.45), (bell(1200, 0.6), tw(15, 7), 0.25), (hum(seg(tw(16), tw(17))), tw(16), 0.3), (scratch(), tw(16, 6), 0.4),
    (beat(118, seg(tw(17), D['duration'] + 0.8), 'pop', 48, (0, 3, 5, 7, 10)), tw(17), 0.25), (pop(), tw(17), 0.5), (shimmer(1.6), tw(17, 7), 0.5),
]

C["remote"] = lambda: [
    (beat(108, seg(0, tw(3, 5)), 'chill', 50, (0, 2, 4, 7, 9)), 0.0, 0.28), (shimmer(1.2), tw(0, 3), 0.35), (click(), tw(2) + 1.1, 0.8), (cheer(1.2), tw(2, 5) + 0.3, 0.3),
    (click(), tw(3) + 0.25, 0.8), (hum(seg(tw(3, 5), tw(5))), tw(3, 5), 0.3), (snore(1.6), tw(5, 3), 0.4),
    (click(), tw(6), 0.7), (beat(170, seg(tw(6), tw(7)), 'pop', 52, (0, 3, 5, 7, 10)), tw(6), 0.3), (jet(seg(tw(6), tw(7))), tw(6), 0.3),
    (click(), tw(7), 0.7), (click(), tw(8), 0.7), (slide(800, 200, 1.2), tw(8), 0.35), (beat(80, seg(tw(8), tw(10)), 'chill', 45, (0, 3, 5, 7, 10)), tw(8), 0.22), (whoosh(1.4, False), tw(8, 5), 0.4), (zipper(0.8), tw(9), 0.35),
    (click(), tw(10) + 0.5, 0.7), (hiss(0.7), tw(10) + 0.6, 0.5), (beat(120, seg(tw(10, 7), tw(11)), 'pop', 48, (0, 2, 4, 7, 9)), tw(10, 7), 0.28), (cheer(1.4), tw(10, 7), 0.35), (bell(880, 0.6), tw(10, 7), 0.3),
    (steps(1.4, 6), tw(11), 0.4), (whoosh(0.5), tw(11, 5), 0.4), (hum(seg(tw(12), tw(13))), tw(12), 0.35), (clang(), tw(13) + 0.3, 0.6), (boom(), tw(13) + 1.1, 0.6),
    (click(), tw(15, 1) + 0.2, 0.8), (shimmer(1.4), tw(15, 1) + 0.3, 0.5), (piano(seg(tw(16), D['duration'] + 0.8), 55, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.8), tw(16), 0.35), (cheer(1.4), tw(16), 0.3),
    (pop(), tw(17, 1), 0.4), (pop(), tw(18), 0.5),
]

C["thermo"] = lambda: [
    (beat(104, seg(0, tw(5)), 'chill', 50, (0, 2, 4, 7, 9)), 0.0, 0.28), (shimmer(1.2), tw(0, 9), 0.3), (bell(660, 0.6), tw(2), 0.3), (bell(660, 0.4), tw(3, 5), 0.35),
    (steps(1.2, 4), tw(4), 0.3), (click(), tw(5) + 0.3, 0.7), (slide(300, 900, 0.9), tw(5) + 0.3, 0.3),
    (hiss(1.6), tw(6, 2), 0.5), (hiss(1.2), tw(6, 5), 0.4), (slide(500, 120, 1.6), tw(7), 0.4), (bubbles(1.4), tw(7, 4), 0.4),
    (click(), tw(8) + 0.2, 0.7), (slide(900, 200, 1.0), tw(8) + 0.2, 0.35), (breeze(seg(tw(8, 5), tw(11, 6))), tw(8, 5), 0.45), (clang(), tw(9, 4), 0.4), (boing(0.5), tw(10, 8), 0.3),
    (click(), tw(11, 6), 0.6), (bigpop(), tw(12) + 0.4, 0.5), (shimmer(1.6), tw(12) + 0.4, 0.5),
    (beat(128, seg(tw(13), tw(15)), 'pop', 50, (0, 4, 7, 9, 11)), tw(13), 0.32), (boom(), tw(13), 0.5), (flap(1.0), tw(13, 7), 0.35), (cheer(1.6), tw(13, 9), 0.4),
    (hum(seg(tw(15), tw(17))), tw(15), 0.35), (steps(1.2, 3), tw(15), 0.3), (click(), tw(17) + 0.3, 0.9), (whoosh(0.8, False), tw(17) + 0.35, 0.4),
    (piano(seg(tw(17, 1), D['duration'] + 0.8), 55, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.8), tw(17, 1), 0.35), (trombone(), tw(18, 8), 0.3), (pop(), tw(19), 0.5),
]

C["moon"] = lambda: [
    (beat(96, seg(0, tw(4)), 'chill', 50, (0, 2, 4, 7, 9)), 0.0, 0.28), (shimmer(1.4), tw(0, 7), 0.35), (taps(10, 0.12), tw(1), 0.3), (taps(12, 0.08), tw(1, 10), 0.3), (bell(660, 0.8), tw(2), 0.25),
    (trombone(), tw(3, 6), 0.25), (hum(seg(tw(4), tw(4, 4))), tw(4), 0.3), (bigpop(), tw(4, 4), 0.6), (taps(14, 0.05), tw(4, 7), 0.4), (whoosh(1.6, False), tw(5), 0.5),
    (boom(), tw(6, 1), 0.8), (clang(), tw(6, 1), 0.4), (boom(), tw(6, 5) + 0.15, 0.8), (boom(), tw(6, 8) + 0.2, 0.8), (clang(), tw(6, 8) + 0.2, 0.5),
    (beat(140, seg(tw(7), tw(13, 8)), 'trap', 45, (0, 1, 5, 7, 8)), tw(7), 0.3), (jet(seg(tw(7), tw(13, 8))), tw(7), 0.2), (boing(0.5), tw(8), 0.35), (clang(), tw(8, 4) + 0.4, 0.4),
    (whoosh(0.6), tw(11) + 0.4, 0.5), (scratch(), tw(12), 0.4), (bigpop(), tw(12, 7) + 0.3, 0.4), (cheer(0.8), tw(12, 7), 0.25), (scratch(), tw(13), 0.6),
    (crickets(seg(tw(13, 8), tw(14))), tw(13, 8), 0.35), (taps(16, 0.1), tw(14), 0.3),
    (piano(seg(tw(15), D['duration'] + 0.8), 55, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.8), tw(15), 0.35), (clang(), tw(15, 5), 0.3), (trombone(), tw(16, 4), 0.25), (pop(), tw(17), 0.5),
]

C["faucet"] = lambda: [
    (beat(100, seg(0, tw(6)), 'chill', 50, (0, 2, 4, 7, 9)), 0.0, 0.28), (bubbles(1.4), tw(0, 7), 0.3), (shimmer(1.2), tw(1), 0.3), (zipper(0.4), tw(2), 0.4), (breeze(1.0), tw(2, 3), 0.3),
    (zipper(0.6), tw(2, 5), 0.4), (boom(), tw(2, 8) + 0.1, 0.6), (boom(), tw(2, 8) + 0.6, 0.5), (cheer(1.2), tw(3), 0.25), (steps(1.2, 3), tw(4), 0.3), (trombone(), tw(5), 0.2),
    (zipper(1.2), tw(6), 0.5), (splash(), tw(6, 6), 0.8), (beat(132, seg(tw(6, 6), tw(14)), 'trap', 43, (0, 1, 5, 7, 8)), tw(6, 6), 0.3), (bubbles(3.0), tw(7), 0.4), (splash(), tw(8), 0.4), (boing(0.6), tw(9), 0.3),
    (clang(), tw(10, 5) + 0.35, 0.7), (splash(), tw(10, 5) + 0.4, 0.6), (steps(1.6, 6), tw(11), 0.35), (bigpop(), tw(12), 0.5), (zipper(0.6), tw(13), 0.4), (zipper(0.6), tw(13) + 0.6, 0.4), (zipper(0.6), tw(13) + 1.2, 0.4),
    (shimmer(1.6), tw(14), 0.5), (cheer(1.6), tw(14, 3), 0.4), (piano(seg(tw(15), D['duration'] + 0.8), 55, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.8), tw(15), 0.35),
    (plink(), tw(16), 0.5), (plink(), tw(16, 7) + 0.7, 0.6), (pop(), tw(17), 0.5),
]

C["fan"] = lambda: [
    (beat(104, seg(0, tw(5)), 'chill', 50, (0, 2, 4, 7, 9)), 0.0, 0.28), (breeze(seg(0, tw(5))), 0.0, 0.2), (shimmer(1.2), tw(0, 7), 0.3), (click(), tw(1, 5), 0.5), (click(), tw(1, 6), 0.5), (click(), tw(1, 8), 0.5),
    (cheer(1.0), tw(2, 4), 0.2), (hum(seg(tw(3), tw(5))), tw(3), 0.3), (bell(1200, 0.5), tw(3, 8), 0.25),
    (click(), tw(5) + 0.2, 0.9), (jet(seg(tw(5) + 0.2, tw(13))), tw(5) + 0.2, 0.45), (beat(140, seg(tw(5, 1), tw(13)), 'trap', 45, (0, 1, 5, 7, 8)), tw(5, 1), 0.3), (breeze(seg(tw(5, 1), tw(13))), tw(5, 1), 0.5),
    (boing(0.5), tw(6, 5), 0.3), (boing(0.5), tw(6, 5) + 0.4, 0.3), (whoosh(0.8), tw(6, 8) + 0.3, 0.4), (whoosh(1.2), tw(7), 0.4), (scrape(), tw(8), 0.5), (scrape(), tw(8) + 1.0, 0.4),
    (steps(1.6, 2), tw(10), 0.35), (clang(), tw(12) + 0.4, 0.5), (bigpop(), tw(12) + 0.45, 0.5), (slide(400, 60, 1.6), tw(13), 0.4),
    (piano(seg(tw(13, 4), D['duration'] + 0.8), 55, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.8), tw(13, 4), 0.35), (boing(0.4), tw(14), 0.3), (pop(), tw(14, 6) + 0.6, 0.5),
    (clang(), tw(16, 3) + 0.4, 0.5), (pop(), tw(17), 0.5),
]


def rope_passes():
    P = [tw(0, 8) + 0.2, tw(2, 6) + 0.9, tw(4, 2) + 0.2, tw(5, 2), tw(5, 3) + 0.1, tw(5, 6), tw(6, 3), tw(6, 9), tw(7, 7) + 0.1, tw(10, 2) + 0.2, tw(11) + 0.35, tw(12) + 0.35]
    t = tw(13) + 0.3
    while t < tw(14): P.append(t); t += 0.85
    t = tw(14)
    while t < tw(20, 5) + 0.6: P.append(t); t += 2.4
    return sorted(P)

C["rope"] = lambda: (lambda P: [
    (breeze(seg(0, D['duration'] + 0.8)), 0.0, 0.35), (hum(seg(0, tw(9))), 0.0, 0.22), (hum(seg(tw(9), tw(15))), tw(9), 0.35), (hum(seg(tw(15), D['duration'] + 0.8)), tw(15), 0.45),
    (crickets(seg(0, tw(9))), 0.0, 0.18), (taps(int(seg(tw(9), tw(14)) / 0.5), 0.5), tw(9), 0.25), (chant(seg(tw(16, 6), tw(19))), tw(16, 6), 0.3),
    (pop(), tw(20), 0.35),
] + [(whoosh(1.2, False), p - 0.7, 0.55) for p in P] + [(boom(), p, 0.5) for p in P] + [(steps(0.3, 4), p + 0.35, 0.3) for p in P])(rope_passes())

C["doors"] = lambda: [
    (breeze(seg(0, tw(5))), 0.0, 0.3), (hum(seg(0, D['duration'] + 0.8)), 0.0, 0.3), (crickets(seg(0, tw(5))), 0.0, 0.15), (clang(), tw(0, 8), 0.25),
    (zipper(0.5), tw(1, 7), 0.3), (zipper(0.5), tw(1, 10), 0.3), (zipper(0.5), tw(1, 12), 0.3), (taps(6, 0.35), tw(4), 0.5),
    (knock(), tw(5, 5) - 0.3, 0.9), (knock(), tw(5, 5) + 0.1, 0.9), (knock(), tw(5, 5) + 0.5, 0.9), (knock(), tw(6) + 0.2, 0.8), (knock(), tw(6) + 0.6, 0.8), (knock(), tw(6) + 1.0, 0.8),
    (zipper(1.0), tw(8) + 0.3, 0.35), (steps(seg(tw(9), tw(12)), 1.6), tw(9), 0.35), (hum(seg(tw(12), tw(16))), tw(12), 0.35),
    (knock(), tw(14) + 0.3, 0.7), (knock(), tw(14) + 0.8, 0.7), (knock(), tw(15) + 0.05, 1.0), (knock(), tw(15) + 0.37, 1.0), (knock(), tw(15) + 0.69, 1.0),
    (steps(seg(tw(16), tw(16, 4)), 6), tw(16), 0.5), (boom(), tw(16, 4) + 0.25, 0.9), (clang(), tw(16, 4) + 0.25, 0.4), (bell(220, 2.0), tw(18), 0.2),
    (knock(), tw(19, 3) + 0.1, 0.8), (knock(), tw(19, 3) + 0.4, 0.8), (knock(), tw(19, 3) + 0.7, 0.8),
]

C["blink"] = lambda: [
    (breeze(seg(0, D['duration'] + 0.8)), 0.0, 0.3), (hum(seg(0, D['duration'] + 0.8)), 0.0, 0.25),
    (siren(seg(0, tw(1, 3))), 0.0, 0.3), (siren(seg(tw(4, 5), tw(6))), tw(4, 5), 0.3), (siren(seg(tw(7), tw(9))), tw(7), 0.15),
    (scrape(), tw(2) + 1.0, 0.6), (scrape(), tw(2, 5), 0.4), (taps(8, 0.5), tw(5), 0.25), (bubbles(0.6), tw(6, 3), 0.2),
    (jet(seg(tw(7, 2), tw(9))), tw(7, 2), 0.08), (boom(), tw(9) + 0.9, 0.6), (hum(seg(tw(10), tw(12))), tw(10), 0.15),
    (clang(), tw(12), 0.5), (scrape(), tw(12) + 0.3, 0.6), (scrape(), tw(12) + 0.6, 0.6), (scrape(), tw(12) + 0.9, 0.6),
    (taps(10, 0.4), tw(13), 0.3), (bell(180, 2.0), tw(16) + 0.6, 0.3), (taps(6, 1.0), tw(17), 0.4), (scrape(), tw(18, 3) + 0.9, 0.7),
]

C["feet"] = lambda: [
    (beat(112, seg(0, tw(7)), 'pop', 50, (0, 2, 4, 7, 9)), 0.0, 0.28), (boing(0.6), tw(0, 7) + 0.4, 0.5), (boing(0.6), tw(2) + 0.6, 0.4), (boing(0.6), tw(3) + 0.8, 0.4), (trombone(), tw(3, 6), 0.25),
    (bell(880, 0.5), tw(5, 6), 0.3), (whoosh(1.0), tw(5, 9), 0.35), (hiss(0.6), tw(6), 0.3), (taps(12, 0.1), tw(6, 10), 0.25),
    (beat(96, seg(tw(7), tw(13)), 'chill', 45, (0, 3, 5, 7, 10)), tw(7), 0.25), (steps(1.6, 2.5), tw(8), 0.4), (boing(0.5), tw(9, 9), 0.3), (boing(0.5), tw(9, 10), 0.3), (boing(0.5), tw(9, 11), 0.3), (boom(), tw(10), 0.6), (bigpop(), tw(10) + 0.2, 0.5),
    (bell(880, 0.6), tw(12, 3), 0.35), (cheer(1.0), tw(12, 3), 0.25), (hum(seg(tw(13), tw(15))), tw(13), 0.3), (shimmer(1.4), tw(13, 9), 0.4), (click(), tw(14, 4), 0.5),
    (zipper(0.8), tw(15, 6), 0.5), (shimmer(1.0), tw(15, 7), 0.4), (beat(124, seg(tw(16), tw(19)), 'pop', 52, (0, 4, 7, 9, 11)), tw(16), 0.3), (kaching(), tw(17), 0.5), (cheer(1.6), tw(17), 0.35),
    (hum(seg(tw(19), tw(20))), tw(19), 0.35), (boom(), tw(20), 0.5), (boing(0.8), tw(21) + 0.1, 0.6),
    (piano(seg(tw(21, 5), D['duration'] + 0.8), 55, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.8), tw(21, 5), 0.35), (pop(), tw(22), 0.5),
]

C["cloud"] = lambda: [
    (beat(102, seg(0, tw(6)), 'chill', 50, (0, 2, 4, 7, 9)), 0.0, 0.28), (bigpop(), tw(0, 6) + 0.3, 0.5), (breeze(seg(tw(0, 9), tw(2, 4))), tw(0, 9), 0.25), (steps(1.0, 4), tw(1), 0.3), (plink(), tw(1, 4), 0.4),
    (trombone(), tw(2, 8), 0.25), (bigpop(), tw(3, 6) + 0.3, 0.5), (boing(0.5), tw(3, 6) + 0.35, 0.3), (shimmer(1.2), tw(4, 5), 0.3), (splash(), tw(5, 7) + 0.25, 0.5), (boing(0.4), tw(5, 10), 0.3),
    (bell(330, 1.0), tw(6), 0.3), (pop(), tw(6, 3) + 0.1, 0.4), (pop(), tw(6, 3) + 0.3, 0.4), (pop(), tw(6, 3) + 0.5, 0.4), (whoosh(1.0), tw(7), 0.5),
    (boom(), tw(7, 4) + 0.05, 0.8), (beat(136, seg(tw(7, 4), tw(13)), 'trap', 43, (0, 1, 5, 7, 8)), tw(7, 4), 0.28), (breeze(seg(tw(7, 4), tw(17))), tw(7, 4), 0.45),
    (boom(), tw(8) + 0.3, 0.6), (boom(), tw(8, 3) + 0.25, 0.5), (boom(), tw(9, 2) + 0.5, 0.5), (boom(), tw(9, 6) + 0.15, 0.7), (bubbles(2.0), tw(10), 0.4), (whoosh(0.8), tw(10, 3) + 0.5, 0.5),
    (splash(), tw(10, 8), 0.4), (steps(1.0, 6), tw(11), 0.35), (clang(), tw(11, 6) + 0.25, 0.4), (boom(), tw(12) + 0.3, 0.5), (whoosh(0.5), tw(13), 0.4),
    (bigpop(), tw(14) + 0.3, 0.5), (shimmer(1.4), tw(14) + 0.35, 0.5), (cheer(1.2), tw(14, 3), 0.25), (bigpop(), tw(15, 9) + 0.25, 0.5), (shimmer(1.0), tw(15, 9) + 0.3, 0.4),
    (bigpop(), tw(16, 11) + 0.25, 0.5), (shimmer(1.0), tw(16, 11) + 0.3, 0.4),
    (piano(seg(tw(17), D['duration'] + 0.8), 55, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.8), tw(17), 0.35),
    (pop(), tw(17) + 0.2, 0.35), (pop(), tw(17) + 0.5, 0.35), (pop(), tw(17) + 0.8, 0.35), (pop(), tw(17) + 1.1, 0.35), (shimmer(1.6), tw(18, 2), 0.5), (cheer(1.6), tw(18, 2), 0.35),
    (trombone(), tw(20) + 0.9, 0.25), (bigpop(), tw(20, 5) + 0.4, 0.5), (breeze(1.4), tw(21), 0.25), (pop(), tw(22), 0.5),
]

C["sky"] = lambda: [
    (beat(100, seg(0, tw(8)), 'chill', 50, (0, 2, 4, 7, 9)), 0.0, 0.28), (shimmer(1.2), tw(0, 7), 0.3), (bell(880, 1.0), tw(1, 4), 0.25), (click(), tw(1, 7) + 0.35, 0.6), (hum(seg(tw(1, 7), tw(6))), tw(1, 7), 0.15),
    (boing(0.4), tw(2), 0.3), (boing(0.4), tw(2, 4), 0.3), (boing(0.4), tw(3, 11) + 0.55, 0.3), (trombone(), tw(4, 5), 0.25), (bigpop(), tw(6, 8) + 0.3, 0.4), (kaching(), tw(7, 8), 0.3),
    (steps(1.0, 4), tw(8), 0.3), (boom(), tw(8, 5) + 0.35, 0.5), (clang(), tw(9) + 0.1, 0.5), (hiss(seg(tw(9, 2), tw(13))), tw(9, 2) + 0.2, 0.3), (flap(1.2), tw(11), 0.3), (zipper(0.6), tw(11, 7), 0.4),
    (click(), tw(12, 5), 0.6), (click(), tw(12, 5) + 0.25, 0.6), (breeze(seg(tw(13), tw(14))), tw(13), 0.25), (steps(2.4, 4), tw(13), 0.3), (click(), tw(14) + 0.8, 0.8), (shimmer(1.4), tw(14) + 0.8, 0.4),
    (piano(seg(tw(15), tw(16)), 60, ((0, 4, 7), (5, 9, 12)), 0.7), tw(15), 0.35), (cheer(1.6), tw(15, 5), 0.4),
    (hum(seg(tw(16), tw(17))), tw(16), 0.25), (boing(0.5), tw(17) + 0.5, 0.4), (boom(), tw(17) + 0.5, 0.5), (cheer(2.0), tw(17) + 0.6, 0.5), (whoosh(0.6), tw(18) + 0.1, 0.4), (bigpop(), tw(18, 4), 0.4),
    (beat(108, seg(tw(19), D['duration'] + 0.8), 'chill', 52, (0, 2, 4, 7, 9)), tw(19), 0.28), (boom(), tw(20) + 0.6, 0.4), (pop(), tw(21), 0.5), (pop(), tw(22), 0.4),
]

C["keyboard"] = lambda: [
    (beat(104, seg(0, tw(6)), 'chill', 50, (0, 2, 4, 7, 9)), 0.0, 0.28), (shimmer(1.0), tw(0, 4), 0.3), (click(), tw(1, 4) + 0.05, 0.7), (click(), tw(1, 4) + 0.15, 0.7), (click(), tw(1, 6) + 0.05, 0.7), (click(), tw(1, 6) + 0.15, 0.7),
    (click(), tw(1, 9) + 0.05, 0.7), (click(), tw(1, 9) + 0.15, 0.7), (boing(0.4), tw(2), 0.3), (boing(0.4), tw(2, 1), 0.3), (boing(0.4), tw(2, 3), 0.3), (click(), tw(3, 3), 0.7), (click(), tw(3, 3) + 0.4, 0.7), (bigpop(), tw(3, 5) + 0.05, 0.5),
    (pop(), tw(4, 8), 0.3), (pop(), tw(4, 8) + 0.2, 0.3), (pop(), tw(4, 8) + 0.4, 0.3), (pop(), tw(4, 8) + 0.6, 0.3), (clang(), tw(5) + 0.55, 0.5), (zipper(0.6), tw(5, 2) + 0.25, 0.4),
    (bell(330, 1.0), tw(6), 0.25), (shimmer(0.8), tw(6, 4), 0.4), (click(), tw(7) + 0.3, 0.7), (beat(130, seg(tw(8), tw(17)), 'trap', 43, (0, 1, 5, 7, 8)), tw(8), 0.28),
    (bigpop(), tw(8), 0.4), (bigpop(), tw(8, 3), 0.4), (bigpop(), tw(8, 5), 0.4), (cheer(1.4), tw(9), 0.35), (taps(6, 0.12), tw(10), 0.4), (trombone(), tw(10, 4), 0.25), (cheer(1.2), tw(11), 0.3),
    (steps(1.6, 7), tw(12), 0.35), (scratch(), tw(13), 0.5), (steps(1.0, 7), tw(13, 5), 0.3), (boom(), tw(14, 4), 0.4), (click(), tw(15) + 0.4, 0.7), (zipper(0.3), tw(15, 3) + 0.2, 0.4),
    (zipper(0.3), tw(16) + 0.35, 0.4), (zipper(0.3), tw(16) + 0.9, 0.4), (zipper(1.0), tw(17) + 0.1, 0.4),
    (piano(seg(tw(18), D['duration'] + 0.8), 55, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.8), tw(18), 0.35), (plink(), tw(19, 3), 0.4), (cheer(1.2), tw(20, 3), 0.3), (pop(), tw(21), 0.5), (pop(), tw(22), 0.4),
]

C["bubble"] = lambda: [
    (piano(seg(0, tw(6)), 64, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.6), 0.0, 0.3), (beat(108, seg(0, D['duration'] + 0.8), 'chill', 52, (0, 2, 4, 7, 9)), 0.0, 0.22),
    (bubbles(1.4), tw(0, 5), 0.4), (bubbles(1.6), tw(1), 0.5), (shimmer(1.2), tw(1, 4), 0.3), (boing(0.4), tw(2) + 0.8, 0.3), (whoosh(1.0), tw(2, 3), 0.4), (shimmer(1.0), tw(2, 5), 0.3),
    (trombone(), tw(3, 6), 0.2), (bell(990, 0.8), tw(4), 0.3), (boing(0.3), tw(5, 5), 0.3), (bell(660, 0.6), tw(6), 0.25), (flap(1.0), tw(6), 0.3), (shimmer(1.2), tw(7, 3), 0.5),
    (plink(), tw(8) + 0.2, 0.5), (bigpop(), tw(8, 1), 0.6), (plink(), tw(8, 2) + 0.2, 0.5), (bigpop(), tw(8, 3), 0.6), (slide(900, 200, 1.0), tw(9), 0.35),
    (boing(0.6), tw(9, 4), 0.5), (boing(0.5), tw(10), 0.6), (boing(0.5), tw(10, 1), 0.6), (boing(0.6), tw(10, 2), 0.6), (boing(0.5), tw(11), 0.4), (whoosh(0.5), tw(11, 4), 0.4), (whoosh(0.5), tw(11, 8), 0.4),
    (slide(600, 300, 1.2), tw(12), 0.25), (steps(0.8, 6), tw(13), 0.3), (click(), tw(13, 4) + 0.3, 0.8), (bubbles(2.4), tw(14), 0.6), (cheer(1.6), tw(15), 0.4), (shimmer(1.4), tw(16), 0.3),
    (trombone(), tw(17), 0.25), (bell(1320, 0.8), tw(18), 0.3), (pop(), tw(19, 3), 0.7), (cheer(1.2), tw(19, 5), 0.35), (pop(), tw(20), 0.5), (pop(), tw(21), 0.4),
]

C["candy"] = lambda: [
    (beat(112, seg(0, D['duration'] + 0.8), 'chill', 52, (0, 2, 4, 7, 9)), 0.0, 0.26), (piano(seg(0, tw(3)), 64, ((0, 4, 7), (5, 9, 12)), 0.5), 0.0, 0.25), (shimmer(1.2), tw(0, 5), 0.3),
    (boing(0.4), tw(1, 5), 0.4), (bigpop(), tw(1, 5) + 0.65, 0.5), (boing(0.4), tw(2), 0.35), (plink(), tw(2) + 0.7, 0.5), (boing(0.4), tw(2, 5), 0.35), (plink(), tw(2, 5) + 0.7, 0.5),
    (slide(500, 200, 1.0), tw(3), 0.3), (boing(0.4), tw(4), 0.4), (bigpop(), tw(4) + 0.65, 0.5), (trombone(), tw(4) + 0.8, 0.25), (bubbles(2.4), tw(5), 0.4), (cheer(1.0), tw(6, 1), 0.25), (pop(), tw(7), 0.5),
]

C["float"] = lambda: [
    (beat(110, seg(0, D['duration'] + 0.8), 'chill', 52, (0, 2, 4, 7, 9)), 0.0, 0.26), (piano(seg(0, tw(4)), 64, ((0, 4, 7), (5, 9, 12)), 0.5), 0.0, 0.22),
    (cheer(0.8), tw(0, 5), 0.25), (boing(0.3), tw(1) + 0.3, 0.4), (boing(0.3), tw(1) + 0.9, 0.4), (slide(300, 1200, 1.4), tw(2) + 0.2, 0.3), (whoosh(0.6), tw(3, 4), 0.4),
    (bell(660, 0.6), tw(4), 0.25), (crickets(seg(tw(5), tw(6))), tw(5), 0.4), (cheer(1.4), tw(6), 0.35), (slide(300, 1500, 1.8), tw(6, 4), 0.3), (whoosh(1.2), tw(6, 10), 0.4), (cheer(1.0), tw(7), 0.25), (pop(), tw(8), 0.5),
]

C["icecream"] = lambda: [
    (beat(116, seg(0, D['duration'] + 0.8), 'chill', 52, (0, 2, 4, 7, 9)), 0.0, 0.26), (shimmer(1.0), tw(0, 5), 0.3), (boing(0.4), tw(1) + 0.4, 0.5), (steps(1.0, 9), tw(1) + 0.8, 0.3),
    (zipper(0.8), tw(2), 0.35), (boing(0.4), tw(3) + 0.2, 0.5), (steps(1.6, 9), tw(3, 7), 0.4), (whoosh(0.5), tw(4), 0.4), (plink(), tw(4) + 0.8, 0.5), (steps(1.4, 7), tw(5), 0.35), (trombone(), tw(5) + 0.8, 0.25),
    (bell(440, 0.6), tw(6) + 0.7, 0.25), (slide(500, 300, 0.8), tw(7, 3), 0.25), (hum(seg(tw(7, 3), tw(8))), tw(7, 3), 0.2), (pop(), tw(8), 0.5), (boing(0.4), tw(8) + 1.6, 0.4),
]

C["europa"] = lambda: [
    (beat(132, seg(0, tw(6)), 'trap', 43, (0, 1, 5, 7, 8)), 0.0, 0.26), (siren(1.6), 0.0, 0.2), (whoosh(1.0), tw(0, 3), 0.4), (shimmer(1.2), tw(2, 7), 0.3), (hum(seg(tw(2, 7), tw(3))), tw(2, 7), 0.2),
    (slide(600, 200, 1.0), tw(3), 0.3), (whoosh(1.2), tw(3, 5), 0.4), (zipper(0.4), tw(4) + 0.3, 0.5), (zipper(0.4), tw(4, 8) + 0.1, 0.5), (zipper(0.4), tw(4, 10) + 0.15, 0.5), (breeze(seg(tw(5), tw(6))), tw(5), 0.4),
    (steps(1.4, 8), tw(6), 0.4), (hum(seg(tw(6, 8), tw(9))), tw(6, 8), 0.15), (boom(), tw(9), 0.6), (chant(seg(tw(9, 3), tw(11))), tw(9, 3), 0.35), (shimmer(2.0), tw(9, 6), 0.5),
    (beat(140, seg(tw(10), tw(14)), 'trap', 45, (0, 1, 5, 7, 8)), tw(10), 0.3), (whoosh(0.5), tw(11), 0.4), (clang(), tw(11, 6) + 0.2, 0.6), (clang(), tw(11, 7) + 0.2, 0.6), (clang(), tw(11, 8) + 0.2, 0.6),
    (breeze(1.6), tw(12), 0.4), (zipper(0.8), tw(14), 0.5), (trombone(), tw(14, 6), 0.25), (shimmer(1.6), tw(15), 0.4), (steps(1.6, 3), tw(15), 0.3),
    (whoosh(1.2), tw(17), 0.5), (cheer(2.0), tw(18), 0.45), (piano(seg(tw(18), D['duration'] + 0.8), 55, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.8), tw(18), 0.35), (bigpop(), tw(19, 5), 0.4), (pop(), tw(20), 0.5),
]

C["backwards"] = lambda: [
    (beat(100, seg(0, tw(7)), 'chill', 50, (0, 2, 4, 7, 9)), 0.0, 0.26), (slide(800, 300, 0.8), tw(0, 3), 0.3),
    (tick(), tw(1), 0.8), (tick(), tw(1, 1), 0.8), (tick(), tw(1, 2), 0.8), (tick(), tw(1, 3), 0.8), (shimmer(1.0), tw(1, 4), 0.3),
    (steps(1.2, 7), tw(2), 0.3), (scratch(), tw(2, 4), 0.4), (boing(0.4), tw(3), 0.3), (clang(), tw(4) + 1.2, 0.4), (bell(880, 0.6), tw(5), 0.25), (cheer(1.0), tw(5, 5), 0.25),
    (whoosh(0.4), tw(6) + 0.5, 0.4), (plink(), tw(6, 8) + 0.3, 0.5), (hum(seg(tw(7), tw(9))), tw(7), 0.15),
    (knock(), tw(8, 7), 0.5), (knock(), tw(8, 8), 0.5), (knock(), tw(8, 9), 0.5),
    (taps(8, 0.25), tw(9), 0.3), (shimmer(1.2), tw(9, 6), 0.35), (boom(), tw(10, 7), 0.4), (bubbles(1.6), tw(11), 0.3),
    (piano(seg(tw(12), tw(14)), 48, ((0, 3, 7), (5, 8, 12)), 0.9), tw(12), 0.3), (steps(1.0, 8), tw(14), 0.35), (trombone(), tw(15), 0.25), (cheer(1.2), tw(16, 5), 0.3),
    (bell(660, 1.6), tw(19), 0.6), (bell(495, 1.8), tw(19, 1), 0.6), (bigpop(), tw(20, 5), 0.4), (bigpop(), tw(20, 7), 0.4), (bigpop(), tw(20, 9), 0.4),
    (beat(108, seg(tw(20), D['duration'] + 0.8), 'chill', 52, (0, 2, 4, 7, 9)), tw(20), 0.26), (kaching(), tw(21, 6) + 0.6, 0.35), (boing(0.5), tw(22) + 1.4, 0.4),
]

C["bench"] = lambda: [
    (beat(100, seg(0, tw(8)), 'chill', 50, (0, 2, 4, 7, 9)), 0.0, 0.26), (shimmer(1.0), tw(1, 9), 0.3), (scrape(), tw(2) + 0.6, 0.4), (boom(), tw(2, 8), 0.4), (siren(1.2), tw(3), 0.25),
    (steps(1.0, 3), tw(4), 0.25), (bubbles(0.8), tw(5), 0.25), (snore(1.2), tw(5, 3), 0.4), (taps(6, 0.15), tw(5, 6), 0.3), (scrape(), tw(6) + 0.7, 0.4), (boom(), tw(6, 8), 0.5), (trombone(), tw(7), 0.2),
    (crickets(seg(tw(8), tw(14))), tw(8), 0.35), (hum(seg(tw(8), tw(15))), tw(8), 0.12), (piano(seg(tw(9), tw(14)), 48, ((0, 3, 7), (5, 8, 12), (3, 7, 10), (0, 3, 7)), 0.9), tw(9), 0.3),
    (steps(1.6, 3), tw(10), 0.3), (piano(seg(tw(13), tw(14)), 55, ((0, 4, 7), (5, 9, 12)), 0.8), tw(13), 0.2), (scrape(), tw(15, 3), 0.5),
    (shimmer(1.6), tw(17), 0.4), (hum(1.8), tw(18), 0.4), (piano(seg(tw(19), D['duration'] + 0.8), 60, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.7), tw(19), 0.35),
    (beat(108, seg(tw(19, 10), D['duration'] + 0.8), 'chill', 52, (0, 2, 4, 7, 9)), tw(19, 10), 0.24), (cheer(1.6), tw(19, 10), 0.35), (kaching(), tw(20, 12), 0.35), (pop(), tw(21), 0.5),
]

C["lies"] = lambda: [
    (hum(seg(0, tw(4))), 0.0, 0.2), (boom(), tw(0, 10), 0.5), (shimmer(1.0), tw(0, 13), 0.3), (beat(96, seg(tw(2), tw(7)), 'chill', 48, (0, 3, 5, 7, 10)), tw(2), 0.24),
    (plink(), tw(2), 0.4), (plink(), tw(2, 4), 0.4), (zipper(0.3), tw(5) + 0.55, 0.5), (boom(), tw(5) + 0.55, 0.3), (bell(660, 0.6), tw(6), 0.2), (zipper(1.2), tw(6, 14), 0.4),
    (hum(seg(tw(7), tw(13))), tw(7), 0.2), (boing(0.5), tw(8, 6), 0.35), (piano(seg(tw(9), tw(13)), 45, ((0, 3, 7), (1, 5, 8)), 1.0), tw(9), 0.3),
    (boom(), tw(10), 0.4), (boom(), tw(10, 3), 0.5), (crickets(seg(tw(11), tw(12))), tw(11), 0.3), (boom(), tw(12, 12), 0.6), (crickets(seg(tw(13), tw(14))), tw(13), 0.4),
    (cheer(1.4), tw(14), 0.35), (piano(seg(tw(14), tw(17)), 60, ((0, 4, 7), (5, 9, 12), (7, 11, 14)), 0.7), tw(14), 0.3), (shimmer(0.6), tw(15, 5), 0.5), (shimmer(0.6), tw(15, 6), 0.5), (shimmer(0.6), tw(15, 7), 0.5),
    (hum(seg(tw(17), tw(18))), tw(17), 0.3), (bell(1320, 1.4), tw(18), 0.6), (beat(112, seg(tw(19), D['duration'] + 0.8), 'chill', 52, (0, 2, 4, 7, 9)), tw(19), 0.26),
    (pop(), tw(19), 0.4), (scratch(), tw(19, 4), 0.4), (trombone(), tw(19, 8) + 0.6, 0.25), (cheer(1.6), tw(21), 0.35), (pop(), tw(22), 0.5),
]

C["whale"] = lambda: [
    (breeze(seg(0, tw(6))), 0.0, 0.35), (hum(seg(0, tw(6))), 0.0, 0.2), (piano(seg(0, tw(5)), 45, ((0, 3, 7), (5, 8, 12), (3, 7, 10), (0, 3, 7)), 1.2), 0.0, 0.28),
    (boom(), tw(1, 7), 0.5), (hum(2.4), tw(2), 0.6), (boom(), tw(2) + 0.2, 0.5), (bubbles(1.6), tw(2), 0.3), (bell(392, 1.4), tw(4), 0.5), (bell(392, 1.4), tw(4) + 0.6, 0.45),
    (shimmer(1.2), tw(5, 12), 0.25), (boom(), tw(6), 0.6), (splash(), tw(6) + 0.6, 0.5), (bubbles(2.0), tw(7), 0.5), (splash(), tw(7) + 0.4, 0.5), (scratch(), tw(8, 9), 0.5),
    (beat(120, seg(tw(6), tw(13)), 'trap', 41, (0, 1, 3, 7, 8)), tw(6), 0.24), (steps(1.4, 6), tw(10), 0.35), (click(), tw(10, 6) + 0.6, 0.6),
    (siren(1.6), tw(11), 0.35), (boom(), tw(11), 0.8), (cheer(2.0), tw(12), 0.35), (trombone(), tw(12, 7), 0.3),
    (hum(seg(tw(13), tw(15))), tw(13), 0.3), (breeze(seg(tw(14), tw(15))), tw(14), 0.5),
    (piano(seg(tw(15), D['duration'] + 0.8), 60, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.9), tw(15), 0.32), (shimmer(2.0), tw(15, 5), 0.45), (splash(), tw(16, 4), 0.4),
    (cheer(1.6), tw(17, 7), 0.3), (trombone(), tw(18), 0.25), (pop(), tw(19), 0.5),
]

C["globe"] = lambda: [
    (piano(seg(0, tw(5)), 60, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.9), 0.0, 0.3), (shimmer(1.4), tw(0, 4), 0.35), (bell(1320, 1.6), tw(0, 7), 0.25),
    (shimmer(1.2), tw(1, 3), 0.4), (whoosh(0.8), tw(2), 0.4), (scrape(), tw(3), 0.4), (boing(0.4), tw(3, 2) + 0.2, 0.35), (boing(0.4), tw(3, 2) + 0.9, 0.35),
    (boom(), tw(4, 8), 0.6), (hum(seg(tw(4), tw(5))), tw(4), 0.3), (beat(140, seg(tw(5), tw(8)), 'trap', 43, (0, 1, 5, 7, 8)), tw(5), 0.26), (breeze(seg(tw(5), tw(7))), tw(5), 0.6), (boom(), tw(5) + 0.3, 0.4),
    (whoosh(1.0), tw(7), 0.4), (bubbles(0.8), tw(7, 7), 0.3), (steps(1.6, 5), tw(8, 6), 0.3), (bell(660, 1.0), tw(9), 0.4), (boom(), tw(10, 4), 0.4),
    (piano(seg(tw(10, 5), D['duration'] + 0.8), 55, ((0, 4, 7), (5, 9, 12), (3, 7, 10), (0, 4, 7)), 1.0), tw(10, 5), 0.32), (shimmer(1.4), tw(12), 0.3),
    (bell(1320, 1.2), tw(13, 7), 0.4), (bell(1568, 1.2), tw(13, 7) + 0.3, 0.35), (cheer(1.4), tw(13, 10), 0.3), (pop(), tw(14), 0.5),
]

C["train"] = lambda: [
    (taps(40, 0.38), 0.0, 0.25), (taps(40, 0.38), 15.2, 0.22), (taps(40, 0.38), 30.4, 0.2), (bell(523, 1.2), tw(0, 3), 0.4), (whoosh(1.0), tw(0, 5), 0.3),
    (piano(seg(0, tw(5)), 55, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.8), 0.0, 0.3), (hum(seg(tw(2, 6), tw(3))), tw(2, 6), 0.4), (snore(1.2), tw(2, 6), 0.4),
    (boom(), tw(3, 5), 0.4), (hum(seg(tw(5), tw(10))), tw(5), 0.2), (steps(1.2, 7), tw(6), 0.35), (boing(0.4), tw(6) + 0.8, 0.3), (whoosh(0.5), tw(6, 6), 0.4),
    (bell(330, 1.4), tw(7, 11), 0.3), (clang(), tw(9) + 0.5, 0.6), (scrape(), tw(10), 0.7), (scrape(), tw(10) + 0.4, 0.6), (zipper(1.2), tw(10), 0.4),
    (piano(seg(tw(11), D['duration'] + 0.8), 60, ((0, 4, 7), (5, 9, 12), (3, 7, 10), (0, 4, 7)), 1.0), tw(11), 0.32), (breeze(seg(tw(11), tw(14))), tw(11), 0.35), (cheer(1.4), tw(12), 0.3),
    (shimmer(1.6), tw(13, 5), 0.4), (bell(784, 1.0), tw(14, 3), 0.3), (trombone(), tw(16, 6), 0.3), (pop(), tw(18), 0.5),
]

C["bubbletown"] = lambda: [
    (hum(seg(0, tw(9))), 0.0, 0.25), (bubbles(3.0), 0.0, 0.35), (piano(seg(0, tw(4)), 52, ((0, 3, 7), (5, 8, 12), (3, 7, 10), (0, 3, 7)), 1.1), 0.0, 0.28), (bubbles(2.0), tw(2), 0.3), (shimmer(1.4), tw(2, 5), 0.3),
    (plink(), tw(5), 0.8), (bubbles(0.8), tw(6) + 0.2, 0.3), (plink(), tw(6, 3) + 0.9, 0.7), (cheer(1.2), tw(7), 0.3), (zipper(0.6), tw(8, 4), 0.4), (scrape(), tw(8, 7), 0.5), (bubbles(1.6), tw(8, 7), 0.5),
    (knock(), tw(9, 6), 0.8), (knock(), tw(9, 7), 0.8), (boom(), tw(10) + 0.2, 0.4), (shimmer(1.2), tw(10, 7), 0.3),
    (piano(seg(tw(12), tw(14)), 48, ((0, 3, 7), (5, 8, 12)), 1.2), tw(12), 0.28), (bell(660, 1.2), tw(13, 7), 0.35), (bubbles(2.4), tw(14), 0.5), (shimmer(1.4), tw(14, 8), 0.45),
    (slide(900, 300, 1.0), tw(15), 0.35), (bubbles(1.4), tw(15, 7), 0.4), (piano(seg(tw(16), D['duration'] + 0.8), 60, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.9), tw(16), 0.32), (cheer(1.8), tw(16), 0.4),
    (bell(1046, 0.8), tw(17), 0.3), (trombone(), tw(18, 7), 0.25), (pop(), tw(19), 0.5),
]

C["leaf"] = lambda: [  # music only: no sound effects (they broke the immersion)
    (piano(seg(0, tw(8)), 55, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.9), 0.0, 0.3),
    (piano(seg(tw(8), tw(14)), 48, ((0, 3, 7), (5, 8, 12), (3, 7, 10), (0, 3, 7)), 1.2), tw(8), 0.28),
    (piano(seg(tw(14), D['duration'] + 0.8), 60, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.9), tw(14), 0.32),
]

C["lava"] = lambda: [  # music only, no sound effects
    (piano(seg(0, tw(6)), 60, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.7), 0.0, 0.3),
    (piano(seg(tw(6), tw(13)), 55, ((0, 3, 7), (5, 8, 12), (7, 10, 14), (0, 3, 7)), 0.6), tw(6), 0.3),
    (piano(seg(tw(13), D['duration'] + 0.8), 60, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.7), tw(13), 0.32),
]

C["slide2"] = lambda: [  # music only, no sound effects; loop-friendly
    (piano(seg(0, D['duration'] + 0.8), 60, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.6), 0.0, 0.3),
]

C["balloon"] = lambda: [  # music only, no sound effects
    (piano(seg(0, tw(6)), 62, ((0, 4, 7), (5, 9, 12), (9, 12, 16), (7, 11, 14)), 0.7), 0.0, 0.3),
    (piano(seg(tw(6), tw(10, 5)), 57, ((0, 3, 7), (8, 12, 15), (5, 8, 12), (7, 11, 14)), 0.55), tw(6), 0.28),
    (piano(seg(tw(10, 5), D['duration'] + 0.8), 62, ((0, 4, 7), (9, 12, 16), (5, 9, 12), (7, 11, 14)), 0.75), tw(10, 5), 0.34),
]

C["walkhouse"] = lambda: [  # music only, no sound effects
    (piano(seg(0, tw(6)), 60, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.85), 0.0, 0.3),
    (piano(seg(tw(6), tw(9)), 57, ((0, 3, 7), (5, 8, 12), (8, 12, 15), (7, 11, 14)), 0.6), tw(6), 0.28),
    (piano(seg(tw(9), tw(11)), 62, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (9, 12, 16)), 1.1), tw(9), 0.33),
    (piano(seg(tw(11), D['duration'] + 0.8), 60, ((0, 4, 7), (9, 12, 16), (5, 9, 12), (7, 11, 14)), 0.8), tw(11), 0.32),
]

C["bunker"] = lambda: [  # music only, no sound effects
    (piano(seg(0, tw(2)), 62, ((0, 4, 7), (7, 11, 14), (9, 12, 16), (5, 9, 12)), 0.9), 0.0, 0.3),
    (piano(seg(tw(2), tw(6)), 57, ((0, 3, 7), (8, 12, 15), (3, 7, 10), (7, 10, 14)), 1.0), tw(2), 0.3),
    (piano(seg(tw(6), tw(9)), 55, ((0, 3, 7), (5, 8, 12), (1, 5, 8), (7, 11, 14)), 0.75), tw(6), 0.3),
    (piano(seg(tw(9), tw(10)), 60, ((0, 4, 7), (5, 9, 12)), 0.8), tw(9), 0.3),
    (piano(seg(tw(10), tw(11)), 57, ((0, 3, 7), (5, 8, 12), (7, 11, 14)), 0.55), tw(10), 0.28),
    (piano(seg(tw(11), D['duration'] + 0.8), 60, ((0, 4, 7), (5, 9, 12), (9, 12, 16), (7, 11, 14)), 0.85), tw(11), 0.34),
]

C["rain"] = lambda: [  # music only, no sound effects
    (piano(seg(0, tw(1)), 62, ((0, 4, 7), (7, 11, 14), (9, 12, 16), (5, 9, 12)), 0.95), 0.0, 0.3),
    (piano(seg(tw(1), tw(5)), 60, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 1.15), tw(1), 0.32),
    (piano(seg(tw(5), tw(6)), 57, ((0, 3, 7), (5, 8, 12), (7, 11, 14)), 0.8), tw(5), 0.28),
    (piano(seg(tw(6), tw(7)), 62, ((0, 4, 7, 11), (5, 9, 12, 16), (9, 12, 16), (7, 11, 14)), 1.0), tw(6), 0.33),
    (piano(seg(tw(7), tw(8)), 55, ((0, 3, 7), (1, 5, 8), (0, 3, 7), (7, 11, 14)), 0.85), tw(7), 0.3),
    (piano(seg(tw(8), tw(10)), 60, ((0, 4, 7), (9, 12, 16), (5, 9, 12)), 0.6), tw(8), 0.28),
    (piano(seg(tw(10), D['duration'] + 0.8), 62, ((0, 4, 7), (7, 11, 14), (9, 12, 16), (5, 9, 12)), 0.9), tw(10), 0.34),
]

C["sleepmoon"] = lambda: [  # lullaby piano, music only
    (piano(seg(0, tw(6)), 64, ((0, 4, 7), (9, 12, 16), (5, 9, 12), (7, 11, 14)), 0.55), 0.0, 0.3),
    (piano(seg(tw(6), tw(8)), 57, ((0, 3, 7), (5, 8, 12), (7, 11, 14)), 0.8), tw(6), 0.28),
    (piano(seg(tw(8), tw(10)), 60, ((0, 4, 7), (5, 9, 12), (0, 4, 7), (7, 11, 14)), 0.7), tw(8), 0.3),
    (piano(seg(tw(10), D['duration'] + 0.8), 64, ((0, 4, 7), (9, 12, 16), (5, 9, 12), (0, 4, 7)), 0.45), tw(10), 0.32),
]

C["nosunset"] = lambda: [  # bright sunny piano, softer under the curtain; music only
    (piano(seg(0, tw(6)), 67, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.42), 0.0, 0.3),
    (piano(seg(tw(6), tw(8)), 62, ((0, 4, 7), (2, 5, 9), (7, 11, 14)), 0.38), tw(6), 0.3),
    (piano(seg(tw(8), tw(10)), 60, ((0, 4, 7), (9, 12, 16), (5, 9, 12), (7, 11, 14)), 0.6), tw(8), 0.3),
    (piano(seg(tw(10), D['duration'] + 0.8), 57, ((0, 3, 7), (5, 8, 12), (0, 4, 7), (7, 11, 14)), 0.7), tw(10), 0.3),
]

C["behindscenes"] = lambda: [  # tired-funny piano, then mysterious for the reveal; music only
    (piano(seg(0, tw(6)), 60, ((0, 4, 7), (9, 12, 16), (5, 9, 12), (7, 11, 14)), 0.5), 0.0, 0.28),
    (piano(seg(tw(6), tw(10)), 57, ((0, 3, 7), (8, 12, 15), (5, 8, 12), (7, 10, 14)), 0.55), tw(6), 0.3),
    (piano(seg(tw(10), tw(13)), 52, ((0, 3, 7), (1, 5, 8), (0, 3, 7), (7, 11, 14)), 0.9), tw(10), 0.32),
    (piano(seg(tw(13), D['duration'] + 0.8), 60, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.5), tw(13), 0.3),
]

C["escape"] = lambda: [  # sneaky night-adventure piano, tense for the cat, warm for the moon; music only
    (piano(seg(0, tw(6)), 62, ((0, 4, 7), (9, 12, 16), (2, 5, 9), (7, 11, 14)), 0.45), 0.0, 0.28),
    (piano(seg(tw(6), tw(9)), 57, ((0, 3, 7), (1, 4, 8), (0, 3, 7), (11, 14, 17)), 0.35), tw(6), 0.32),
    (piano(seg(tw(9), tw(12)), 60, ((0, 4, 7), (5, 9, 12), (9, 12, 16), (7, 11, 14)), 0.75), tw(9), 0.28),
    (piano(seg(tw(12), D['duration'] + 0.8), 62, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.45), tw(12), 0.3),
]

C["xmas"] = lambda: [  # jolly sleigh-bell-free festive piano, a sad minor turn for the gray Tuesday; music only
    (piano(seg(0, tw(7)), 65, ((0, 4, 7), (5, 9, 12), (2, 5, 9), (7, 11, 14)), 0.38), 0.0, 0.28),
    (piano(seg(tw(7), tw(9, 3)), 60, ((0, 4, 7), (9, 12, 16), (5, 9, 12), (7, 11, 14)), 0.6), tw(7), 0.28),
    (piano(seg(tw(9, 3), tw(11)), 57, ((0, 3, 7), (8, 12, 15), (5, 8, 12), (7, 10, 14)), 0.9), tw(9, 3), 0.3),
    (piano(seg(tw(11), D['duration'] + 0.8), 65, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.38), tw(11), 0.32),
]

C["dogs"] = lambda: [  # bouncy playful piano, a sneaky minor turn for the plotting cats; music only
    (piano(seg(0, tw(7)), 67, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.3), 0.0, 0.28),
    (piano(seg(tw(7), tw(8)), 57, ((0, 3, 7), (5, 8, 12), (7, 11, 14), (0, 3, 7)), 0.45), tw(7), 0.3),
    (piano(seg(tw(8), D['duration'] + 0.8), 67, ((0, 4, 7), (9, 12, 16), (5, 9, 12), (7, 11, 14)), 0.3), tw(8), 0.3),
]

def raga(dur, root=62, spb=0.24, seed=3, bright=1.0):
    """bouncy piano in a Bhairav-like mode (S r G m P d N), over a low tanpura-style piano drone; piano tones only"""
    n = int(dur * SR); x = np.zeros(n); sc = [0, 1, 4, 5, 7, 8, 11, 12, 13, 16]
    def note(t0, midi, g, d=0.7):
        f = 440 * 2 ** ((midi - 69) / 12); t = T(1.4)
        s_ = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)) * np.exp(-t / d) * np.minimum(1, t / 0.004)
        i = int(t0 * SR); j = min(n, i + len(s_))
        if 0 <= i < n: x[i:j] += s_[: j - i] * g
    phr = [0, 2, 3, 4, 3, 2, 1, 0, 4, 5, 6, 7, 6, 4, 5, 4, 3, 2, 3, 1, 2, 0, 1, 0]
    r = np.random.default_rng(seed); k = 0; tt = 0.0
    while tt < dur:
        if k % 8 == 0: note(tt, root - 24, 0.3, 1.6); note(tt, root - 17, 0.22, 1.6)
        if k % 8 == 4: note(tt, root - 12, 0.2, 1.2)
        if k % 2 == 0 or r.random() < 0.6: note(tt, root + sc[phr[k % len(phr)]], 0.2 * bright, 0.45)
        if k % 4 == 2: note(tt, root - 12 + sc[(phr[k % len(phr)] + 2) % 8], 0.1, 0.4)
        tt += spb; k += 1
    return x * np.minimum(1, T(dur) / 0.2) * np.minimum(1, (dur - T(dur)) / 0.6)
C["gorehabba"] = lambda: [  # bouncy Bhairav-mode piano with a piano drone; a slower, wider section for the pond and hugs; music only
    (raga(seg(0, tw(7)), 62, 0.24), 0.0, 0.34),
    (raga(seg(tw(7), tw(8)), 62, 0.32, 5, 0.9), tw(7), 0.34),
    (raga(seg(tw(8), D['duration'] + 0.8), 62, 0.22, 7), tw(8), 0.34),
]
C["creators"] = lambda: [  # slow tender piano: wistful minor for the story, hushed and low for the empty bench, a hopeful major lift at the end; music only
    (piano(seg(0, tw(5)), 57, ((0, 3, 7), (8, 12, 15), (3, 7, 10), (10, 14, 17)), 0.95), 0.0, 0.3),
    (piano(seg(tw(5), tw(7)), 52, ((0, 3, 7, 12), (8, 12, 15), (5, 8, 12), (7, 11, 14)), 1.2), tw(5), 0.26),
    (piano(seg(tw(7), D['duration'] + 0.8), 60, ((0, 4, 7, 12), (7, 11, 14), (9, 12, 16), (5, 9, 12, 17)), 0.95), tw(7), 0.3),
]
C["tie"] = lambda: [  # festive piano that starts when someone stirs and cuts dead when they stop; sad minor for Mr. Grumble; silence for the door; the big burst when he finally stirs; music only
    (piano(seg(tw(0, 3), tw(2, 7)), 65, ((0, 4, 7), (5, 9, 12), (2, 5, 9), (7, 11, 14)), 0.3), tw(0, 3), 0.3),
    (piano(seg(tw(3), tw(3, 3)), 65, ((0, 4, 7), (5, 9, 12), (2, 5, 9), (7, 11, 14)), 0.3), tw(3), 0.3),
    (piano(seg(tw(3, 3), tw(6)), 57, ((0, 3, 7), (8, 12, 15), (5, 8, 12), (7, 11, 14)), 1.0), tw(3, 3), 0.26),
    (piano(seg(tw(6), 27.45), 50, ((0, 3, 7), (1, 5, 8)), 0.9), tw(6), 0.16),
    (piano(seg(tw(7), tw(7, 10)), 60, ((0, 4, 7, 12), (5, 9, 12)), 1.1), tw(7), 0.16),
    (piano(seg(tw(7, 10), D['duration'] + 0.8), 65, ((0, 4, 7, 12), (5, 9, 12, 17), (2, 5, 9, 14), (7, 11, 14, 19)), 0.26), tw(7, 10), 0.34),
]
C["circle"] = lambda: [  # bouncy party piano, a hush when Grandma is pushed in, a fast wild burst for her headspin, a proud march for the new mayor; music only
    (piano(seg(0, tw(4, 7)), 67, ((0, 4, 7), (9, 12, 16), (5, 9, 12), (7, 11, 14)), 0.22), 0.0, 0.3),
    (piano(seg(tw(4, 7), tw(5, 3)), 55, ((0, 3, 7), (1, 5, 8)), 0.7), tw(4, 7), 0.16),
    (piano(seg(tw(5, 3), tw(6)), 64, ((0, 4, 7, 12), (5, 9, 12, 17), (7, 11, 14, 19), (0, 4, 7, 12)), 0.14), tw(5, 3), 0.36),
    (piano(seg(tw(6), D['duration'] + 0.8), 65, ((0, 4, 7, 12), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.3), tw(6), 0.3),
]
C["returns"] = lambda: [  # brisk jingly piano for the returns line, sparse sad chords when everybody cries, a stern stop for "no", bright CTA; music only
    (piano(seg(0, tw(4, 5)), 62, ((0, 4, 7, 12), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.2), 0.0, 0.3),
    (piano(seg(tw(4, 5), tw(6)), 57, ((0, 3, 7), (5, 8, 12), (3, 7, 10), (7, 10, 14)), 0.5), tw(4, 5), 0.24),
    (piano(seg(tw(6), tw(7, 2)), 62, ((0, 4, 7), (2, 5, 9), (4, 7, 11), (5, 9, 12)), 0.24), tw(6), 0.26),
    (piano(seg(tw(7, 2) + 0.6, D['duration'] + 0.8), 62, ((0, 4, 7, 12), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.2), tw(7, 2) + 0.6, 0.3),
]
C["newyear"] = lambda: [  # sparkly night piano, ticking hits on the countdown, a frantic run, a big chord at midnight, a lazy bedroom waltz and a sly grandma tune; music only
    (piano(seg(0, tw(1)), 60, ((0, 4, 7, 11), (5, 9, 12, 16), (2, 5, 9, 12), (7, 11, 14)), 0.4), 0.0, 0.26),
    (piano(seg(tw(1, 4), tw(2, 9)), 64, ((0, 4, 7), (2, 5, 9), (4, 7, 11), (5, 9, 12)), 0.12), tw(1, 4), 0.3),
    (piano(seg(tw(2, 9), D['duration'] + 0.8), 60, ((0, 4, 7, 12), (5, 9, 12, 17), (7, 11, 14, 19), (0, 4, 7, 12), (9, 12, 16), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.3), tw(2, 9), 0.3),
]
C["recap"] = lambda: [  # upbeat year-in-review piano, one bright hit per month cut, a big lift for 2027; music only
    (piano(seg(0, tw(7)), 64, ((0, 4, 7, 12), (7, 11, 14), (9, 12, 16), (5, 9, 12)), 0.2), 0.0, 0.3),
    (piano(seg(tw(7), D['duration'] + 0.8), 64, ((5, 9, 12, 17), (7, 11, 14, 19), (0, 4, 7, 12, 16)), 0.3), tw(7), 0.34),
]
C["glowup"] = lambda: [  # sparkly pop piano for the glow-ups, a confused walking bass for "nobody recognizes anybody", a soft ballad for "tell me baby", a stop on "no"; music only
    (piano(seg(0, tw(2)), 65, ((0, 4, 7, 11), (9, 12, 16), (5, 9, 12, 16), (7, 11, 14)), 0.2), 0.0, 0.3),
    (piano(seg(tw(2), tw(6)), 60, ((0, 3, 7), (1, 5, 8), (0, 3, 7), (-2, 2, 5)), 0.3), tw(2), 0.28),
    (piano(seg(tw(6), tw(7)), 62, ((0, 4, 7, 11), (9, 12, 16), (5, 9, 12), (7, 11, 14)), 0.55), tw(6), 0.3),
    (piano(seg(tw(7, 1), D['duration'] + 0.8), 65, ((0, 4, 7, 12), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.22), tw(7, 1), 0.3),
]
C["slip"] = lambda: [  # bouncy skating-waltz piano, a stinger chord on each score, a sad dip for the crying judges, a bright CTA; music only
    (piano(seg(0, tw(4)), 64, ((0, 4, 7, 12), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.18), 0.0, 0.3),
    (piano(seg(tw(4), tw(5)), 57, ((0, 3, 7), (5, 8, 12)), 0.45), tw(4), 0.26),
    (piano(seg(tw(5), D['duration'] + 0.8), 65, ((0, 4, 7, 12), (7, 11, 14), (9, 12, 16), (5, 9, 12)), 0.16), tw(5), 0.3),
]
C["alsojob"] = lambda: [  # punchy two-step piano that switches mood per job: a disco bounce for the DJ, a hot stomp for the baker, a siren-ish riff for the police, a sly grandma tune; music only
    (piano(seg(0, tw(1, 2)), 64, ((0, 4, 7, 12), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.18), 0.0, 0.3),
    (piano(seg(tw(1, 2), tw(2)), 62, ((0, 4, 7, 11), (9, 12, 16), (5, 9, 12, 16), (7, 11, 14)), 0.12), tw(1, 2), 0.32),
    (piano(seg(tw(2), tw(4)), 60, ((0, 3, 7), (5, 8, 12), (7, 10, 14), (0, 3, 7)), 0.16), tw(2), 0.28),
    (piano(seg(tw(4), D['duration'] + 0.8), 65, ((0, 4, 7, 12), (7, 11, 14), (9, 12, 16), (5, 9, 12)), 0.2), tw(4), 0.3),
]
C["wallet"] = lambda: [  # bouncy shopping piano, a shrill minor cluster for the horror mall, a quiet hush for the socks, a cheerful free tune; music only
    (piano(seg(0, tw(3)), 64, ((0, 4, 7, 12), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.16), 0.0, 0.3),
    (piano(seg(tw(3), tw(4)), 57, ((0, 1, 6), (0, 3, 6), (1, 4, 7)), 0.2), tw(3), 0.3),
    (piano(seg(tw(4), tw(5, 5)), 62, ((0, 4, 7), (2, 5, 9), (4, 7, 11), (5, 9, 12)), 0.18), tw(4), 0.28),
    (piano(seg(tw(6), D['duration'] + 0.8), 65, ((0, 4, 7, 12), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.18), tw(6), 0.3),
]
C["snowman"] = lambda: [  # twinkly winter piano, a pompous march for the mayor snowman, a creepy minor turn for the scary one, a cheeky landlord tune; music only
    (piano(seg(0, tw(2)), 67, ((0, 4, 7, 11), (5, 9, 12, 16), (2, 5, 9, 12), (7, 11, 14)), 0.18), 0.0, 0.28),
    (piano(seg(tw(2), tw(3)), 60, ((0, 4, 7, 12), (5, 9, 12), (7, 11, 14)), 0.25), tw(2), 0.3),
    (piano(seg(tw(3), tw(4)), 57, ((0, 3, 6), (0, 3, 7), (1, 4, 7)), 0.3), tw(3), 0.3),
    (piano(seg(tw(4), D['duration'] + 0.8), 64, ((0, 4, 7, 12), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.18), tw(4), 0.3),
]
C["dishes"] = lambda: [  # warm dinner piano, a frantic gallop for the fast eaters, a slow lazy waltz for grandma's three hours, a proud finish; music only
    (piano(seg(0, tw(1)), 62, ((0, 4, 7, 12), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.25), 0.0, 0.28),
    (piano(seg(tw(1), tw(4)), 64, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.1), tw(1), 0.32),
    (piano(seg(tw(4), tw(6)), 60, ((0, 4, 7, 11), (5, 9, 12, 16), (2, 5, 9, 12), (7, 11, 14)), 0.5), tw(4), 0.26),
    (piano(seg(tw(6), D['duration'] + 0.8), 65, ((0, 4, 7, 12), (7, 11, 14), (9, 12, 16), (5, 9, 12)), 0.2), tw(6), 0.3),
]
C["passenger"] = lambda: [  # dreamy space chords, a lonely minor turn, a cheeky wake-up bit, a warm love theme, rising suspense for the window, then a deflated comic tune for the parking-lot twist; music only
    (piano(seg(0, tw(2)), 62, ((0, 7, 14, 16), (5, 12, 16, 19), (2, 9, 14, 17), (7, 14, 17, 21)), 0.45), 0.0, 0.26),
    (piano(seg(tw(2), tw(3)), 57, ((0, 3, 7, 10), (5, 8, 12)), 0.5), tw(2), 0.26),
    (piano(seg(tw(3), tw(4)), 64, ((0, 4, 7, 12), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.14), tw(3), 0.28),
    (piano(seg(tw(4), tw(5)), 60, ((0, 4, 7, 11), (9, 12, 16, 19), (5, 9, 12, 16), (7, 11, 14, 17)), 0.36), tw(4), 0.3),
    (piano(seg(tw(5), tw(6)), 57, ((0, 3, 7), (1, 5, 8), (2, 5, 9), (3, 7, 10), (5, 8, 12)), 0.32), tw(5), 0.28),
    (piano(seg(tw(6), tw(7)), 52, ((0, 3, 6, 9),), 1.2), tw(6), 0.24),
    (piano(seg(tw(7), D['duration'] + 0.8), 65, ((0, 4, 7), (2, 5, 9), (4, 7, 11), (0, 4, 7)), 0.18), tw(7), 0.3),
]
C["shred"] = lambda: [  # big cheerful march-like piano, a mysterious minor dip for "it just appears"; music only
    (piano(seg(0, tw(3)), 64, ((0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)), 0.28), 0.0, 0.28),
    (piano(seg(tw(3), tw(4)), 57, ((0, 3, 7), (8, 12, 15), (5, 8, 12), (7, 11, 14)), 0.5), tw(3), 0.3),
    (piano(seg(tw(4), D['duration'] + 0.8), 64, ((0, 4, 7), (9, 12, 16), (5, 9, 12), (7, 11, 14)), 0.28), tw(4), 0.3),
]

for sig, t, g in C[EP]():
    add(np.asarray(sig, dtype=float), t, g)
# light swish on every cut (fast-cut episodes)
SJ = os.path.join(B, "shots.json")
if EP in ("cows", "banana", "hypergamy", "hole", "aura", "huss", "knocker", "higher", "trend", "nostalgia", "tuesday", "forest", "scratch", "views", "sleeper", "slide", "school", "thumbs", "card", "prayer", "detector", "bar", "buffet", "remote", "thermo", "moon", "faucet", "fan", "feet", "cloud", "sky", "keyboard", "bubble", "candy", "float", "icecream", "europa", "backwards", "bench", "lies", "whale", "globe", "train", "bubbletown") and os.path.exists(SJ):
    for i, st in enumerate(json.load(open(SJ))[1:]):
        add(swish(), st - 0.08, 0.16 + 0.04 * (i % 2))
out /= max(1.0, np.max(np.abs(out)))
with wave.open(os.path.join(B, "sfx.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(out, -1, 1) * 0.9 * 32767).astype(np.int16).tobytes())

subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", os.path.join(B, "voice.wav"), "-i", os.path.join(B, "sfx.wav"),
                "-filter_complex", "[0:a]aresample=44100,apad[v];[1:a]volume=0.5[s];[v][s]amix=inputs=2:normalize=0:duration=shortest,"
                f"atrim=0:{TOTAL:.3f},alimiter=limit=0.95,loudnorm=I=-14:TP=-1.0",
                "-ar", "44100", "-ac", "2", os.path.join(B, "mix.wav")], check=True)
print("mix ok", EP, round(TOTAL, 2))
