set -e; O=$1
ln_(){ I=$(ffmpeg -hide_banner -i $1 -af ebur128 -f null - 2>&1 | grep "I:" | tail -1 | grep -oE "\-[0-9.]+"); G=$(python3 -c "print(-14-($I))"); ffmpeg -v error -y -i $1 -af "volume=${G}dB,aresample=192000,alimiter=limit=0.70:level=0:attack=3:release=60,aresample=48000" $2; }
ln_ mix_vo.wav a1.wav & ln_ mix_vo_soft.wav a2.wav & 
ffmpeg -v error -y -framerate 30 -i fr/%05d.jpg -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -crf 18 -preset medium -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv v.mp4 & wait
ffmpeg -v error -y -i v.mp4 -i a1.wav -c:v copy -c:a aac -b:a 256k -movflags +faststart $O/emtiazlab_2years_VO_no_music.mp4
ffmpeg -v error -y -i v.mp4 -i a2.wav -c:v copy -c:a aac -b:a 256k -movflags +faststart $O/emtiazlab_2years_VO_very_soft_music.mp4
