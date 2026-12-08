#!/bin/bash
# master.sh File.mp4 — two-pass loudnorm to -14 LUFS (linear), TP -1.5; heavy video (>12 Mbps) re-encoded to ≤12 Mbps.
cd "$(dirname "$0")/../out"; f=$1
J=$(ffmpeg -hide_banner -nostats -i "$f" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p')
g(){ echo "$J" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
AF="loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true"
BR=$(ffprobe -v error -show_entries format=bit_rate -of csv=p=0 "$f")
if [ "$BR" -gt 12500000 ]; then V="-c:v libx264 -preset medium -crf 20 -maxrate 12M -bufsize 24M -pix_fmt yuv420p"; else V="-c:v copy"; fi
ffmpeg -y -loglevel error -i "$f" -af "$AF,aresample=48000,alimiter=limit=${LIM:-0.8}:attack=2:release=60:level=false" $V -c:a aac -b:a 192k -movflags +faststart "tmp_$f" && mv "tmp_$f" "$f"
echo "$f done"
