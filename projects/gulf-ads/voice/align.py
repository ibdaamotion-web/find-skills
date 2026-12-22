"""Word times for each finished voice file: whisper words matched to the script the user approved."""
import re,json,sys,difflib,subprocess,numpy as np
from faster_whisper import WhisperModel
txt=open('voice/final-text.txt',encoding='utf8').read(); S={}
for b in re.split(r'\n-{20,}\n',txt):
    m=re.search(r'^((?:KSA|UAE)-\d) – (.+)$',b,re.M)
    if m: S[m[1]]=[l.strip() for l in b[b.index('اسم الملف'):].split('\n')[1:] if l.strip()]
n=lambda w: re.sub('[^\u0621-\u064a0-9]','',re.sub('[\u064b-\u0652\u0640]','',w)).translate(str.maketrans('أإآىة','ااايه'))
pcm=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
M=WhisperModel('large-v3-turbo',device='cpu',compute_type='int8',cpu_threads=4); out={}
for k,L in S.items():
    segs,_=M.transcribe(pcm(f'voice/audio/{k}.m4a'),language='ar',word_timestamps=True,initial_prompt=' '.join(L)[:600],condition_on_previous_text=False)
    W=[(w.word.strip(),w.start,w.end) for s in segs for w in s.words]; sc=[(i,w) for i,l in enumerate(L) for w in l.split() if n(w)]
    a=[n(w) for _,w in sc]; b=[n(w[0]) for w in W]; T=[None]*len(a)
    for op,i1,i2,j1,j2 in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes():
        if op=='equal':
            for x in range(i2-i1): T[i1+x]=[W[j1+x][1],W[j1+x][2]]
        elif op=='replace':
            t0,t1=W[j1][1],W[j2-1][2]
            for x in range(i2-i1): T[i1+x]=[t0+(t1-t0)*x/(i2-i1),t0+(t1-t0)*(x+1)/(i2-i1)]
    miss=sum(t is None for t in T); last=0
    for i,t in enumerate(T):
        if t is None: T[i]=[last,last+.2]
        last=T[i][1]
    out[k]=[{'text':l,'words':[[w,round(T[x][0],2),round(T[x][1],2)] for x,(i,w) in enumerate(sc) if i==li]} for li,l in enumerate(L)]
    print('##',k,'missing',miss); print('HEARD:',' '.join(w[0] for w in W))
    for li,l in enumerate(out[k]): print(f"{l['words'][0][1]:6.2f}-{l['words'][-1][2]:6.2f}", ' '.join(f"{w[0]}@{w[1]}" for w in l['words']))
json.dump(out,open('voice/timing.json','w'),ensure_ascii=False,indent=0)
