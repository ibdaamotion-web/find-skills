#!/usr/bin/env bash
# Prepare montage segments: trim, speed, upscale to 1920x1080@30 (silent)
set -e
C=../clips
O=assets/v
mkdir -p $O
f() { ls $C/$1-*.mp4 | head -1; }
SC="scale=1920:1080:flags=lanczos,unsharp=5:5:0.6,format=yuv420p"
# seg name src start end speed [interp]
seg() {
  local n=$1 s=$2 a=$3 b=$4 sp=$5 it=$6
  local vf="trim=$a:$b,setpts=(PTS-STARTPTS)/$sp"
  if [ "$it" = "mi" ]; then vf="$vf,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1"; else vf="$vf,fps=30"; fi
  ffmpeg -v error -y -i "$(f $s)" -an -vf "$vf,$SC" -c:v libx264 -crf 15 -preset medium $O/$n.mp4
}
# hook: orbit 1x -> crust burst 0.5x -> crumbs 1.6x
seg h1 aa64f4c4 2.8 4.3 1.0
seg h2 aa64f4c4 4.3 5.3 0.5 mi
seg h3 aa64f4c4 5.3 7.9 1.6
printf "file 'h1.mp4'\nfile 'h2.mp4'\nfile 'h3.mp4'\n" > $O/h.txt
ffmpeg -v error -y -f concat -safe 0 -i $O/h.txt -c copy $O/hook.mp4 && rm $O/h1.mp4 $O/h2.mp4 $O/h3.mp4 $O/h.txt
seg spice   acfd9bac 0   7.0 1.6
seg flour   73c9aae2 0   1.2 0.6 mi
seg oil     05d35a7a 0   2.9 1.0
seg drop    497f41f9 0.5 4.8 1.2
seg rise    66adbf21 0   7.9 1.5
seg rise2   684e2ac9 2.0 7.5 1.5
seg split   1148ed22 0   7.9 1.4
seg strips  b43bc616 0   7.9 1.5
seg drizzle bb5b8e1a 0   7.0 1.6
seg steam   e91b0d8f 0   4.0 1.0
seg hot     3da13eba 0   7.5 1.6
seg boom    6dc2b585 0   7.9 1.25
seg orbit   26b3fa88 0   7.9 1.6
seg meal    7eb8fa2a 0   7.9 1.4
# mascot (green) -> keyed VP9 alpha
key() {
  local n=$1 s=$2 a=$3 b=$4 sp=$5
  ffmpeg -v error -y -i "$(f $s)" -an -vf "trim=$a:$b,setpts=(PTS-STARTPTS)/$sp,fps=30,scale=1920:1080:flags=lanczos,chromakey=0x00B040:0.26:0.08,despill=type=green,format=yuva420p" -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 6M -auto-alt-ref 0 $O/$n.webm
}
key knock 076706f3 1.0 7.9 1.15
key thumbs a424453b 1.5 7.9 1.1
