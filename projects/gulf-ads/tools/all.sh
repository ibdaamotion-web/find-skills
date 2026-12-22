#!/bin/bash
# render every film, two at a time, then sound and mux
cd "$(dirname "$0")/.."; run(){ for f in "$@"; do node tools/render.js $f video out/$f.v.mp4 3 >out/$f.log 2>&1; done; }
run ksa1 ksa3 uae2 & run ksa2 uae1 uae3 & wait; bash tools/audio.sh; for f in ksa1 ksa2 ksa3 uae1 uae2 uae3; do bash tools/mux.sh $f; done; echo ALLDONE
