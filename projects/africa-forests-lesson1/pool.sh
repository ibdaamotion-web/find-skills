mkdir -p seg2; cp main.js seg2/main_render.js
python3 -c "
a=1330;e=9768;n=16;s=(e-a)/n
for i in range(n): print(round(a+i*s),round(a+(i+1)*s),f'{i:02d}')" > segs.txt
time xargs -P 4 -L 1 sh -c 'node r.js v $0 $1 seg2/$2.mp4 && echo done $2' < segs.txt
