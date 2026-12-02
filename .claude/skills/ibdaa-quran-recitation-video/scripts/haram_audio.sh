#!/usr/bin/env bash
# Haram-style polish for Quran recitation. NO pitch/auto-tune ever.
# Usage: haram_audio.sh in.mp3 ir.wav out.wav [wet=0.35] [target_lufs=-14]
set -euo pipefail
IN=$1; IR=$2; OUT=$3; WET=${4:-0.35}; LUFS=${5:--14}
CHAIN="[0:a]aformat=sample_rates=44100:channel_layouts=stereo,highpass=f=70,afftdn=nf=-55:nr=6,\
equalizer=f=300:t=q:w=1.2:g=-2.5,equalizer=f=3200:t=q:w=1.5:g=2,highshelf=f=9000:g=2.5,deesser=i=0.35,\
acompressor=threshold=-22dB:ratio=2.5:attack=15:release=200:makeup=2,asplit[d][w];\
[w][1:a]afir=dry=0:wet=1,highpass=f=150,lowpass=f=9000,volume=${WET}[r];[d][r]amix=inputs=2:normalize=0"
TMP=$(mktemp --suffix=.wav)
ffmpeg -v error -y -i "$IN" -i "$IR" -filter_complex "$CHAIN" "$TMP"
M=$(ffmpeg -hide_banner -i "$TMP" -af loudnorm=I=$LUFS:TP=-1:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$M" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i "$TMP" -af "loudnorm=I=$LUFS:TP=-1:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" -c:a pcm_s16le "$OUT"
rm -f "$TMP"
ffmpeg -hide_banner -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" | tail -2
