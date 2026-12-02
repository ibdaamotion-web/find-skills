#!/usr/bin/env bash
# Clean + smooth a recitation recorded on a phone / voice note (Opus/AAC) BEFORE haram_audio.sh.
# RNNoise (mixed 60%, keeps the reciter's tone) + light spectral denoise + warm, de-harshed EQ + de-ess
# + a touch of exciter for air above the codec cut. Never changes pitch.
# Usage: clean_voice.sh in.audio out.wav [rnnoise_mix=0.6]
set -euo pipefail
D=$(cd "$(dirname "$0")/.." && pwd)
MIX=${3:-0.6}
ffmpeg -v error -y -i "$1" -af "aresample=48000,highpass=f=80:poles=2,\
arnndn=m=$D/models/cb.rnnn:mix=$MIX,afftdn=nr=8:nf=-52:tn=1,\
equalizer=f=140:t=q:w=1:g=1,equalizer=f=320:t=q:w=1.2:g=-2,equalizer=f=3400:t=q:w=1.5:g=-2,highshelf=f=9000:g=-1,\
deesser=i=0.5:f=0.5,aexciter=amount=0.6:drive=6:blend=0:freq=6500:ceil=16000,\
acompressor=threshold=-20dB:ratio=2:attack=20:release=250:makeup=1" -ar 44100 "$2"
