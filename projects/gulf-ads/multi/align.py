import json,sys,difflib,re,subprocess,numpy as np
from faster_whisper import WhisperModel
S=json.load(open('multi/voice.json')); n=lambda w: re.sub('[^\u0621-\u064a0-9]','',w).translate(str.maketrans('أإآىة','ااايه'))
pcm=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
M=WhisperModel('large-v3-turbo',device='cpu',compute_type='int8',cpu_threads=3); out={}
for k in ('KSA','UAE'):
    L=S[k]; segs,_=M.transcribe(pcm(f'multi/voice/{k.lower()}.m4a'),language='ar',word_timestamps=True,initial_prompt=' '.join(L)[:600],condition_on_previous_text=False)
    W=[(w.word.strip(),w.start,w.end) for s in segs for w in s.words]; sc=[(i,w) for i,l in enumerate(L) for w in l.split() if n(w)]
    a=[n(w) for _,w in sc]; b=[n(w[0]) for w in W]; T=[None]*len(a)
    for op,i1,i2,j1,j2 in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes():
        if op=='equal':
            for x in range(i2-i1): T[i1+x]=[W[j1+x][1],W[j1+x][2]]
        elif op=='replace':
            t0,t1=W[j1][1],W[j2-1][2]
            for x in range(i2-i1): T[i1+x]=[t0+(t1-t0)*x/(i2-i1),t0+(t1-t0)*(x+1)/(i2-i1)]
    print('##',k,'missing',sum(t is None for t in T)); last=0
    for i,t in enumerate(T):
        if t is None: T[i]=[last,last+.2]
        last=T[i][1]
    out[k]=[[[w,round(T[x][0],2),round(T[x][1],2)] for x,(i,w) in enumerate(sc) if i==li] for li,l in enumerate(L)]
    print('HEARD:',' '.join(w[0] for w in W))
    for l in out[k]: print(' '.join(f"{w[0]}@{w[1]}" for w in l),'|',l[-1][2])
json.dump(out,open('multi/timing.json','w'),ensure_ascii=False)
