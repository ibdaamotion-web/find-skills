# part t0 t1 out : 2 procs, then mux audio delayed 4s
p=$1;a=$2;b=$3;o=$4;m=$(python3 -c "print(($a+$b)/2)")
python3 render.py $p $a $m $o.a.mp4 & python3 render.py $p $m $b $o.b.mp4 & wait
printf "file '$o.a.mp4'\nfile '$o.b.mp4'\n" > $o.txt
ffmpeg -v error -y -f concat -safe 0 -i $o.txt -c copy $o.v.mp4
ffmpeg -v error -y -i $o.v.mp4 -i /home/user/find-skills/projects/yasin-31-54/part$p.wav -filter_complex "[1:a]adelay=4000:all=1,atrim=$a:$b,asetpts=PTS-STARTPTS,apad[x]" -map 0:v -map "[x]" -shortest -c:v copy -c:a aac -b:a 256k -movflags +faststart $o.mp4
