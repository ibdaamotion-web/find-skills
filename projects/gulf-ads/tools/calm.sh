#!/bin/bash
# calm preview: cues -> sound, frames -> video, mux
cd "$(dirname "$0")/.."; mkdir -p out/final; f=ksa1calm
(node tools/render.js $f sfx out/k1c.json && python3 tools/sfx.py KSA-1 out/k1c.json voice/audio/KSA-1.m4a 16.7 out/k1c.wav) & node tools/render.js $f video out/k1c.v.mp4 3 | grep -E 'done|TEXT' ; wait
ffmpeg -v error -y -i out/k1c.v.mp4 -i out/k1c.wav -af "afade=t=out:st=16.55:d=0.15" -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -c:a aac -b:a 256k -t 16.7 -movflags +faststart out/final/KSA-1-calm-preview.mp4
