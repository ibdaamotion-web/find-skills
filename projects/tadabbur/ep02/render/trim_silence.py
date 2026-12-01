# تدبُّر: قياس السكوت في أول وآخر كل ملف تلاوة (من غير ما نلمس الكلام نفسه) → render/trim.json
# الكلام = أي 0.1ث صوتها أعلى من -30dB. off = أول كلام - 0.12ث ، end = آخر كلام + 0.35ث (عشان ذيل الصدى الطبيعي يفضل)
import json,subprocess,glob,os
import numpy as np
out={}
for f in sorted(glob.glob('audio/*.mp3')):
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','s16le','-ac','1','-ar','16000','-'],capture_output=True).stdout,np.int16).astype(float)/32768
    w=1600;r=np.array([20*np.log10(np.sqrt(np.mean(a[i:i+w]**2))+1e-9) for i in range(0,len(a)-w+1,w)])
    on=np.where(r>-30)[0];d=len(a)/16000
    s=on[0]*.1;e=(on[-1]+1)*.1
    k=os.path.basename(f)[:-4];key='i' if k.startswith('istiadha') else str(int(k[3:]))
    out[key]={'off':round(max(0,s-0.12),3),'end':round(min(d,e+0.35),3),'file':f}
    print(key,round(d,2),'->',out[key]['off'],out[key]['end'])
json.dump(out,open('render/trim.json','w'),indent=1)
