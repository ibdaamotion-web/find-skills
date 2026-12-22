#!/bin/bash
# picture + mastered sound -> deliverable, plus a QC sheet at 2 frames/s
cd "$(dirname "$0")/.."; mkdir -p out/final; f=$1; id=$(echo $f | sed 's/\(...\)\(.\)/\U\1-\2/')
ffmpeg -v error -y -i out/$f.v.mp4 -i out/$f.wav -c:v libx264 -preset medium -crf 19 -maxrate 12M -bufsize 20M -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart out/final/$id.mp4
ffmpeg -v error -y -i out/final/$id.mp4 -vf "fps=2,scale=150:-1,tile=16x6" -frames:v 1 out/qc_$f.jpg; ls -la out/final/$id.mp4; ffprobe -v error -show_entries stream=codec_name,width,height,duration -of csv=p=0 out/final/$id.mp4
