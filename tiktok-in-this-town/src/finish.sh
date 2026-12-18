#!/bin/sh
# join rendered chunks + the mixed audio into output/in-this-town-<ep>.mp4: src/finish.sh <ep> partA partB ...
EP=$1; shift; B=build/$EP; IN=""; N=0; F=""
for p in "$@"; do IN="$IN -i $B/$p.mp4"; F="$F[$N:v]"; N=$((N+1)); done
OUT=${TMPDIR:-/tmp}/finish_$EP.mp4
ffmpeg -loglevel error -y $IN -i $B/mix.wav -filter_complex "${F}concat=n=$N:v=1:a=0[v];[$N:a]apad=whole_dur=60[a]" -map "[v]" -map "[a]" \
  -c:v libx264 -preset slow -b:v 12000k -maxrate 15000k -bufsize 20000k -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT" \
  && mv "$OUT" output/in-this-town-$EP.mp4 && ffprobe -v error -show_entries format=duration,size -of csv=p=0 output/in-this-town-$EP.mp4
