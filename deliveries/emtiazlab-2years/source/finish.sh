set -e; O=$1
ln_(){ I=$(ffmpeg -hide_banner -i $1 -af ebur128 -f null - 2>&1 | grep "I:" | tail -1 | grep -oE "\-[0-9.]+"); G=$(python3 -c "print($2-($I))"); ffmpeg -v error -y -i $1 -af "volume=${G}dB,aresample=192000,alimiter=limit=0.66:level=0:attack=3:release=60,aresample=48000" $3; }
ln_ mix.wav -14 m1.wav; ln_ mix_vo_bed.wav -24 $O/music_sfx_low_for_voiceover.wav
ffmpeg -v error -y -framerate 30 -i fr/%05d.jpg -i m1.wav -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -crf 18 -preset medium -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 256k -movflags +faststart $O/emtiazlab_2years_30off.mp4
