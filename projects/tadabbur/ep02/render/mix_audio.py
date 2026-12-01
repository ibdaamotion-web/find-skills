# تدبُّر ح2: تركيب الصوت على التايملاين. كسب ثابت بس (من غير ضغط ولا تعديل طبقة) لحد -14 LUFS.
import json,subprocess,sys,re
tl=json.load(open(sys.argv[1]));out=sys.argv[2]
fn=lambda a:'audio/istiadha-001000.mp3' if a=='i' else f'audio/0180{a}.mp3'
ins=[];flt=[]
for i,s in enumerate(tl['seg']):
    ins+=['-i',fn(s['a'])];d=int(round(s['start']*1000));o=s.get('off',0)
    flt.append(f"[{i}:a]atrim=start={o}:duration={s['dur']},asetpts=PTS-STARTPTS,aresample=48000,adelay={d}|{d}[a{i}]")  # السكوت بس اللي بيتشال
n=len(tl['seg']);mix=''.join(f'[a{i}]' for i in range(n))+f"amix=inputs={n}:normalize=0,apad,atrim=0:{tl['TOTAL']:.3f}"
def meas(extra):
    r=subprocess.run(['ffmpeg','-v','info']+ins+['-filter_complex',';'.join(flt)+';'+mix+extra+',ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1]),float(re.findall(r'Peak:\s+(-?[\d.]+)',r)[-1])
I,P=meas('');g=min(-14-I,-1-P)  # الذروة ماتعدّيش -1 dBTP
subprocess.run(['ffmpeg','-y','-v','error']+ins+['-filter_complex',';'.join(flt)+';'+mix+f',volume={g:.2f}dB','-c:a','pcm_s16le','-ar','48000',out],check=True)
print('gain',round(g,2),'dB -> TP',round(P+g,2),'dBTP, TOTAL',tl['TOTAL'])
