# توقيت كلمات التلاوة: faster-whisper (word timestamps) + ربط كل كلمة بكلمة ayat.json بالترتيب.
# النص المعروض دايمًا من ayat.json؛ التفريغ بيستخدم للتوقيت بس.
import json,re,subprocess,sys,numpy as np
from faster_whisper import WhisperModel
root=sys.argv[1]; ay=json.load(open(f'{root}/render/ayat.json',encoding='utf-8'))
m=WhisperModel("medium",device="cpu",compute_type="int8")
def load(f):
    raw=subprocess.run(["ffmpeg","-v","error","-i",f,"-f","s16le","-ac","1","-ar","16000","-"],capture_output=True).stdout
    return np.frombuffer(raw,np.int16).astype(np.float32)/32768
def voiced(a,thr=0.02,win=320):
    e=np.sqrt(np.convolve(a**2,np.ones(win)/win,'same')); idx=np.where(e>thr)[0]
    return idx[0]/16000, idx[-1]/16000
out={}
for k,text in ay.items():
    f=f"{root}/audio/002{int(k):03d}.mp3"; a=load(f); dur=len(a)/16000; v0,v1=voiced(a)
    words=text.split(' ')
    if len(words)==1:
        out[k]={"duration":round(dur,3),"words":[{"w":words[0],"start":round(v0,2),"end":round(v1,2)}],"method":"energy"}; continue
    segs,_=m.transcribe(a,language="ar",word_timestamps=True,beam_size=5,vad_filter=False)
    ws=[w for s in segs for w in s.words if re.search(r'[ء-ي]',w.word)]
    if len(ws)!=len(words):
        print(f"آية {k}: عدد الكلمات مختلف ({len(ws)} مقابل {len(words)})",[w.word for w in ws]); sys.exit(1)
    res=[]
    for i,(w,t) in enumerate(zip(words,ws)):
        res.append({"w":w,"asr":t.word.strip(),"start":round(max(t.start,v0 if i==0 else 0),2),"end":round(t.end,2),"p":round(t.probability,2)})
    res[-1]["end"]=round(max(res[-1]["end"],v1),2)
    out[k]={"duration":round(dur,3),"words":res,"method":"faster-whisper medium"}
json.dump(out,open(f'{root}/timing/word-timings.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
for k,v in out.items(): print(k," | ".join(f"{x.get('asr',x['w'])} {x['start']}-{x['end']}" for x in v['words']))
