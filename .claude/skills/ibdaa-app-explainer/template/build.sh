#!/usr/bin/env bash
# bash build.sh out.mp4 [vo.wav] [hook_audio.wav hook_len]  -> renders missing frames, mixes, masters to -14 LUFS, exports.
# Delete frames/ (or only the changed range) after editing project.js. If hook/ exists its frames replace the first ones.
set -euo pipefail; cd "$(dirname "$0")"; out="$1"; vo="${2:-}"; hk="${3:-}"; hl="${4:-4}"; J=$(nproc); [ "$J" -gt 4 ] && J=4
pids=(); for ((i=0;i<J;i++)); do node run.js video $i $J & pids+=($!); done; for p in "${pids[@]}"; do wait "$p"; done
node run.js cues; args=(); [ -n "$vo" ] && args+=(--vo "$vo"); [ -n "$hk" ] && args+=(--hook "$hk" --hook-len "$hl"); python3 sfx.py "${args[@]}"
L=../ibdaa-audio-engineer/scripts/loudnorm2.sh; [ -f "$L" ] || L="$(git -C "${REPO:-$HOME/find-skills}" rev-parse --show-toplevel)/.claude/skills/ibdaa-audio-engineer/scripts/loudnorm2.sh"
bash "$L" mix_raw.wav mix_norm.wav -14 anull
rm -rf seq; mkdir seq; for f in frames/*.jpg; do b=$(basename "$f"); if [ -f "hook/$b" ]; then ln -s "../hook/$b" seq/$b; else ln -s "../$f" seq/$b; fi; done
ffmpeg -v error -y -framerate 30 -i seq/%05d.jpg -i mix_norm.wav -af "aresample=192000,alimiter=limit=0.70:level=false,aresample=48000" -vf "scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p" -c:v libx264 -preset veryfast -crf 17 -maxrate 14M -bufsize 28M -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 256k -shortest -movflags +faststart "$out"
ffprobe -v error -show_entries stream=codec_name,nb_frames:format=duration -of csv "$out"; ffmpeg -hide_banner -nostats -i "$out" -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"
