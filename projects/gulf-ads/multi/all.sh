#!/bin/bash
# both films in 4 parallel halves, then join
cd "$(dirname "$0")/.."; for r in "ksa 0 29 a" "ksa 29 58 b" "uae 0 29.2 a" "uae 29.2 58.4 b"; do set -- $r; node multi/render.js $1 video $PWD/out/$1.$4.mp4 1 $2 $3 > out/r.$1.$4.log 2>&1 & done; wait
for w in ksa uae; do printf "file $PWD/out/$w.a.mp4\nfile $PWD/out/$w.b.mp4\n" > out/$w.txt; ffmpeg -v error -y -f concat -safe 0 -i out/$w.txt -c copy out/$w.v.mp4; done; cat out/r.*.log
