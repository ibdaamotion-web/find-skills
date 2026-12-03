#!/bin/bash
# mix.sh vN OutName.mp4 — VO (ducks SFX) + designed SFX, no music, -14 LUFS
cd "$(dirname "$0")/.."
ffmpeg -y -loglevel error -i out/$1-silent.mp4 -i vo/$1.tight.wav -i html/$1-sfx.wav -filter_complex "[1:a]aresample=48000,aformat=channel_layouts=stereo,adelay=500|500,highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,apad,asplit=2[v][vk];[2:a]volume=0.8[s0];[s0][vk]sidechaincompress=threshold=0.05:ratio=4:attack=10:release=250[s];[v][s]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart out/$2
