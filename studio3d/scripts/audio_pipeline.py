"""Audio pipeline for a Short: voice -> tightened & processed voice -> SFX mix,
plus words.json (word timings on the final audio) and mouth.json (lip-sync per frame).

Usage from a per-video config script:
    from audio_pipeline import run
    run(cfg)   # see videos/<name>/audio_config.py for an example
Requires: ffmpeg, numpy, faster-whisper.
"""
import json
import os
import re
import subprocess

import numpy as np

SR = 44100
CHAIN = (
    "highpass=f=80,equalizer=f=250:t=q:w=1.2:g=-2.5,equalizer=f=3500:t=q:w=1.0:g=2.5,"
    "highshelf=f=10000:g=1.5,deesser=i=0.35,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2,"
    "loudnorm=I=-16:TP=-1.5:LRA=7"
)
# sound file -> (seconds from file start to its hit/peak)
PEAK = {"boom": 0.0, "fahhh": 0.25, "woosh": 0.7, "riser": 2.45}


def sh(args, **kw):
    return subprocess.run(args, check=True, capture_output=True, **kw)


def transcribe(src, work):
    wav = os.path.join(work, "vo16.wav")
    sh(["ffmpeg", "-y", "-v", "error", "-i", src, "-ar", "16000", "-ac", "1", wav])
    raw = sh(["ffmpeg", "-v", "error", "-i", wav, "-f", "s16le", "-"]).stdout
    a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    from faster_whisper import WhisperModel

    model = WhisperModel("base.en", device="cpu", compute_type="int8")
    segs, _ = model.transcribe(a, word_timestamps=True)
    return [(w.start, w.end, w.word.strip()) for s in segs for w in s.words]


def run(cfg):
    src, work, out = cfg["voice"], cfg["work"], cfg["out"]
    os.makedirs(work, exist_ok=True)
    os.makedirs(out, exist_ok=True)
    words = transcribe(src, work)
    raw = sh(["ffmpeg", "-v", "error", "-i", src, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"]).stdout
    a = np.frombuffer(raw, np.int16).astype(np.float32)

    # 1) tighten pauses
    det = subprocess.run(
        ["ffmpeg", "-hide_banner", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", "silencedetect=n=-40dB:d=0.2", "-f", "null", "-"],
        input=raw, capture_output=True,
    ).stderr.decode()
    st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", det)]
    en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", det)]

    def target(s, e):
        # cfg["pauses"]: list of (word_after_pause, occurrence_index, seconds)
        for w, occ, sec in cfg.get("pauses", []):
            hits = [ws for ws, we, ww in words if ww.lower().strip(".,?!\"") == w]
            if len(hits) > occ and s - 0.1 <= hits[occ] <= e + 0.15:
                return sec
        return cfg.get("default_pause", 0.16)

    fade = int(0.008 * SR)
    keep, pos, cum, removed = [], 0, [], 0.0
    for s, e in zip(st, en):
        if s < 0.05:
            continue
        t = target(s, e)
        if e - s <= t:
            continue
        keep.append((pos, int((s + t / 2) * SR)))
        pos = int((e - t / 2) * SR)
        removed += (e - s) - t
        cum.append((e, removed))
    keep.append((pos, len(a)))
    parts = []
    for i, (x, y) in enumerate(keep):
        seg = a[x:y].copy()
        if i > 0:
            seg[:fade] *= np.linspace(0, 1, fade)
        if i < len(keep) - 1:
            seg[-fade:] *= np.linspace(1, 0, fade)
        parts.append(seg)
    tight = os.path.join(work, "vo_tight.pcm")
    np.concatenate(parts).astype(np.int16).tofile(tight)

    tempo = cfg.get("tempo", 1.04)
    voice_out = os.path.join(out, "VO_traitee.wav")
    sh(["ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", tight, "-af", f"atempo={tempo},{CHAIN},aresample={SR}", "-ar", str(SR), voice_out])

    # piecewise map original time -> output time (times inside a cut gap snap to the gap's edge)
    segs, acc = [], 0
    for x, y in keep:
        segs.append((x / SR, y / SR, acc / SR))
        acc += y - x

    def nt(t):
        out_t = 0.0
        for x, y, o in segs:
            if t < x:
                out_t = o
                break
            out_t = o + min(t, y) - x
            if t <= y:
                break
        return round(out_t / tempo, 3)

    new_words = [{"w": w, "s": nt(s), "e": nt(e)} for s, e, w in words]
    # cfg["fixes"]: (first_word, occurrence, n_words, [replacement words]) – fix ASR misreads,
    # replacement words share the original span evenly
    for fw, occ, n, rep in cfg.get("fixes", []):
        idx = [i for i, x in enumerate(new_words) if x["w"].lower().strip(".,?!\"") == fw][occ]
        s0, e0 = new_words[idx]["s"], new_words[idx + n - 1]["e"]
        d = (e0 - s0) / len(rep)
        new_words[idx : idx + n] = [{"w": r, "s": round(s0 + i * d, 3), "e": round(s0 + (i + 1) * d, 3)} for i, r in enumerate(rep)]
    # cfg["inserts"]: (line_index, [words]) – lines ASR skipped entirely (e.g. "Hic!"); timed from the
    # TTS line spans written next to the raw VO (<voice>.lines.json), split evenly
    # cfg["from_lines"]: rebuild every word from the TTS script itself, line by line: whisper timings
    # when its word count for that line matches, else spread over the line by character length
    if cfg.get("from_lines"):
        spans = json.load(open(src + ".lines.json"))
        rebuilt = []
        for ls, le, text in spans:
            toks = text.split()
            s0, e0 = nt(ls), nt(le)
            got = [x for x in new_words if s0 - 0.05 <= (x["s"] + x["e"]) / 2 <= e0 + 0.05]
            if len(got) == len(toks) and len(toks) >= 3:
                rebuilt += [{"w": tk, "s": g["s"], "e": g["e"]} for tk, g in zip(toks, got)]
            else:
                # trim Kokoro's lead/tail padding a bit
                s1, e1 = s0 + 0.08, e0 - 0.12
                tot = sum(len(tk) + 1 for tk in toks)
                acc = 0
                for tk in toks:
                    a0 = s1 + (e1 - s1) * acc / tot
                    acc += len(tk) + 1
                    rebuilt.append({"w": tk, "s": round(a0, 3), "e": round(s1 + (e1 - s1) * acc / tot, 3)})
        new_words = rebuilt
    if cfg.get("inserts"):
        spans = json.load(open(src + ".lines.json"))
        for li, rep in cfg["inserts"]:
            s0, e0 = nt(spans[li][0]), nt(spans[li][1])
            d = (e0 - s0) / len(rep)
            new_words = [x for x in new_words if not (x["s"] >= s0 - 0.02 and x["e"] <= e0 + 0.02)]
            new_words += [{"w": r, "s": round(s0 + i * d, 3), "e": round(s0 + (i + 1) * d, 3)} for i, r in enumerate(rep)]
        new_words.sort(key=lambda x: x["s"])
    json.dump(new_words, open(cfg["words_json"], "w"))

    def find(word, occ=0, edge="e"):
        hits = [x for x in new_words if x["w"].lower().strip(".,?!\"") == word]
        return hits[occ]["s" if edge == "s" else "e"]

    # 2) SFX: cfg["sfx"] = list of (kind, word, occurrence, edge 's'|'e', gain_dB, cut_seconds|None)
    files = cfg["sfx_files"]
    ev = []
    for kind, word, occ, edge, gain, cut in cfg["sfx"]:
        t = find(word, occ, edge) - PEAK[kind] + (0.05 if kind == "fahhh" else 0)
        ev.append((max(0.0, t), kind, gain, cut, f"{kind} @ {word}"))
    ev.sort()
    args = ["ffmpeg", "-v", "error", "-y", "-i", voice_out]
    fil = []
    for i, (t, kind, gain, cut, _) in enumerate(ev):
        args += ["-i", files[kind]]
        tr = f"atrim=0:{cut},afade=t=out:st={cut * 0.6:.2f}:d={cut * 0.4:.2f}," if cut else ""
        fil.append(f"[{i + 1}:a]aformat=channel_layouts=mono,aresample={SR},{tr}volume={gain}dB,adelay={int(t * 1000)}:all=1[s{i}]")
    fil.append("[0:a]" + "".join(f"[s{i}]" for i in range(len(ev))) + f"amix=inputs={len(ev) + 1}:normalize=0,alimiter=limit=0.89,loudnorm=I=-14:TP=-1:LRA=9[m]")
    mix = cfg["mix_out"]
    os.makedirs(os.path.dirname(mix), exist_ok=True)
    sh(args + ["-filter_complex", ";".join(fil), "-map", "[m]", "-ar", str(SR), "-b:a", "192k", mix])
    with open(os.path.join(out, "timing_SFX.txt"), "w") as f:
        f.write("Placement des SFX sur VO_traitee.wav (temps = début du fichier son)\n\n")
        for t, kind, gain, cut, label in ev:
            f.write(f"{int(t // 60)}:{t % 60:05.2f}  {kind:<6} {gain:>3} dB  {'(coupé %.1fs)' % cut if cut else '':<12} {label}\n")

    # 3) lip-sync: mouth openness per frame
    fps = cfg.get("fps", 30)
    raw2 = sh(["ffmpeg", "-v", "error", "-i", voice_out, "-ac", "1", "-ar", str(fps * 1000), "-f", "s16le", "-"]).stdout
    v = np.frombuffer(raw2, np.int16).astype(float) / 32768
    rms = [float(np.sqrt((v[i:i + 1000] ** 2).mean())) for i in range(0, len(v), 1000)]
    p95 = np.percentile(rms, 95)
    json.dump([round(min(1, max(0, (x / p95 - 0.08) / 0.7)), 2) for x in rms], open(cfg["mouth_json"], "w"))
    dur = float(sh(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mix]).stdout)
    print(f"voice tightened: -{removed:.2f}s, final {dur:.2f}s, {len(ev)} sfx")
    for t, kind, gain, cut, label in ev:
        print(f"  {t:6.2f}  {label}")
    return new_words, dur
