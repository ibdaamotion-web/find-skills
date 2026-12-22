#!/bin/bash
# cues from the film code -> synth + voice mix, all films in parallel
cd "$(dirname "$0")/.."; one(){ f=$1; id=$(echo $f | sed 's/\(...\)\(.\)/\U\1-\2/'); node tools/render.js $f sfx out/$f.cues.json >/dev/null 2>out/$f.cues.log || { cat out/$f.cues.log; return 1; }; python3 tools/sfx.py $id out/$f.cues.json voice/audio/$id.m4a $2 out/$f.wav; rm -f out/$f.wav.pre.wav; }
one ksa1 43.4 & one ksa2 47 & one ksa3 40.2 & one uae1 39 & one uae2 39.2 & one uae3 37.2 & wait
