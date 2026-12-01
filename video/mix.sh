#!/usr/bin/env bash
# Assemble narration + music + rendered frames -> le-puits.mp4 (1080x1920, TikTok-ready)
set -euo pipefail
cd "$(dirname "$0")"
B=${BUILD:-build}
OUT=${OUT:-le-puits.mp4}
export B
# narration track: place each line at its audio_at offset
python3 - <<'EOF'
import json, subprocess
import os
B = os.environ["B"]
tl = json.load(open(f"{B}/timeline.json"))
inputs, filt = [], []
for i, s in enumerate(tl["shots"]):
    inputs += ["-i", s["audio"]]
    ms = int(s["audio_at"] * 1000)
    filt.append(f"[{i}:a]aresample=44100,adelay={ms}|{ms}[a{i}]")
n = len(tl["shots"])
filt.append("".join(f"[a{i}]" for i in range(n)) + f"amix=inputs={n}:normalize=0,apad=whole_dur={tl['duration']+0.5}[out]")
subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(filt),
                       "-map", "[out]", "-ac", "2", f"{B}/voice.wav"])
EOF
echo "file '${VIDEO:-frames.mp4}'" > $B/parts.txt
sed -i "s#file '#file '#" $B/parts.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i $B/parts.txt -c copy $B/video_raw.mp4
ffmpeg -y -loglevel error -i $B/video_raw.mp4 -i $B/voice.wav -i $B/music.wav \
  -filter_complex "[1:a]highpass=f=70,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,volume=1.6,asplit=2[v][v2];[2:a]volume=0.55[m];[m][v]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=300[md];[md][v2]amix=inputs=2:normalize=0,volume=1.75,alimiter=limit=0.95[a];[0:v]scale=1080:1920:flags=lanczos,unsharp=5:5:0.4[vv]" \
  -map "[vv]" -map "[a]" -c:v libx264 -preset slow -crf 24 -maxrate 9M -bufsize 18M -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
echo done: "$OUT"
