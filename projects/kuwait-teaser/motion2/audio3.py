import numpy as np, subprocess, wave, sys
sys.path.insert(0,'../preview')
SR=48000; DUR=42.0; N=int(SR*DUR); rng=np.random.default_rng(3)
def load(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','s16le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(r,np.int16).astype(np.float32)/32768
vo=np.zeros(N); v=load('../audio/vo2.mp3'); vo[:len(v)]=v[:N]
sfx=np.zeros(N); mus=np.zeros(N)
def put(buf,s,t,g=1.0):
    i=int(t*SR); s=s[:max(0,N-i)]; buf[i:i+len(s)]+=s*g
def env(n,a,d): t=np.arange(n)/SR; return np.minimum(1,t/max(a,1e-4))*np.exp(-t/d)
def noise(sec): return rng.standard_normal(int(sec*SR))
def sm(x,k): return np.convolve(x,np.ones(k)/k,'same')
def sweep(f0,f1,sec):
    t=np.arange(int(sec*SR))/SR; f=f0*(f1/f0)**(t/sec); return np.sin(2*np.pi*np.cumsum(f)/SR)
def whoosh(sec=.45,g=1):
    n=noise(sec); t=np.linspace(0,1,len(n)); e=np.sin(np.pi*t**.7)**2
    return (sm(n,5)*.3-sm(n,40)*.7)*e*g
def hit(big=1.0):
    n=int(1.8*SR); o=sweep(130,36,1.8)*env(n,.002,.5)
    c=noise(.4)*env(int(.4*SR),.0008,.05); o[:len(c)]+=sm(c,3)*.6
    return np.tanh(o*1.4)*big
def boom(): x=hit(1.2); x+=sweep(55,25,1.8)*env(int(1.8*SR),.01,1.0)*.9; return np.tanh(x)
def pop(): t=np.arange(int(.12*SR))/SR; return np.sin(2*np.pi*(900-5000*t)*t)*np.exp(-t/.03)*.5
def snap(): return sm(noise(.1),2)*env(int(.1*SR),.0005,.015)*.6
def ding(f=1760): t=np.arange(int(1.5*SR))/SR; return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.5*t)+.3*np.sin(2*np.pi*f*2*t))*np.exp(-t/.4)*.25
def tick(): t=np.arange(int(.04*SR))/SR; return np.sin(2*np.pi*2500*t)*np.exp(-t/.006)*.35
def blip(f): t=np.arange(int(.06*SR))/SR; return np.sign(np.sin(2*np.pi*f*t))*np.exp(-t/.02)*.07
def riser(sec,g=1):
    n=noise(sec); t=np.linspace(0,1,len(n)); return ((n-sm(n,30))*t**2.2*.3 + sweep(180,1400,sec)*t**3*.12)*g
def drone(sec,f=55):
    t=np.arange(int(sec*SR))/SR; x=(np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.5*t+1)+.3*np.sin(2*np.pi*f*2.01*t))*.16
    return x*np.minimum(1,t/.8)*np.minimum(1,(sec-t)/.5)
def draw_scratch(sec): n=noise(sec); return (n-sm(n,6))*.06*np.abs(np.sin(np.linspace(0,30,len(n))))
def door(): return sm(noise(1.0),60)*env(int(1.0*SR),.2,.4)*1.2 + sweep(90,60,1.0)*env(int(1.0*SR),.1,.4)*.3
def shimmer(sec):
    t=np.arange(int(sec*SR))/SR; x=sum(np.sin(2*np.pi*f*t+f)*np.exp(-((t-sec/2)/(sec/3))**2) for f in [2093,2637,3136,3951]); return x*.05
def counter(sec): out=np.zeros(int(sec*SR)); [out.__setitem__(slice(int(i*.05*SR),int(i*.05*SR)+int(.04*SR)),tick()[:len(out[int(i*.05*SR):int(i*.05*SR)+int(.04*SR)])]*.5) for i in range(int(sec/.05))]; return out
def heartb():
    x=np.zeros(int(.5*SR)); a=sweep(70,40,.18)*env(int(.18*SR),.002,.06); x[:len(a)]+=a; i=int(.22*SR); x[i:i+len(a)]+=a*.7; return x
# ---------- SFX timeline (matches motion/index.html)
put(sfx,drone(4.6,49),0,.8)
for i,t in enumerate([.05,.13,.21]): put(sfx,whoosh(.5,.6),t)
put(sfx,draw_scratch(.8),.7,1)
for i in range(4): put(sfx,pop(),1.6+i*.2,.8)
for o in [0,.25,.5]: put(sfx,ding(880),2.34+o,.25)
put(sfx,riser(.5,1.2),3.04); put(sfx,hit(1.1),3.54); put(sfx,hit(.85),4.12)
put(sfx,whoosh(.6),4.3,1); 
put(sfx,draw_scratch(.8),4.62,1)
for i in range(6): put(sfx,pop(),5.1+i*.15,.5)
put(sfx,whoosh(.35),7.35,.8); put(sfx,ding(1320),7.45,.6)
for i in range(14): put(sfx,tick(),7.6+i*.065,.6)
for i in range(9): put(sfx,pop(),8.56+i*.07,.7)
put(sfx,whoosh(.4),10.2,.8)
for i in range(6): put(sfx,sweep(400,160,.25)*env(int(.25*SR),.005,.08)*.5,10.32+i*.15)
put(sfx,whoosh(.3),11.5,.7)
for i in range(18): put(sfx,blip(700+40*i),11.62+i*.06,1)
put(sfx,riser(.45),12.3); put(sfx,hit(.9),12.76); put(sfx,ding(2000),12.78,.5)
put(sfx,whoosh(.6),12.85,1); put(sfx,hit(.8),13.12); put(sfx,ding(1760),13.3,.9); put(sfx,shimmer(1.2),13.4,1)
put(sfx,draw_scratch(1.9),15.2,1); put(sfx,whoosh(.3),15.0,.6)
for i in range(5): put(sfx,pop(),16.56+i*.08,.7)
put(sfx,whoosh(.35),17.4,.8)
for i in range(5): put(sfx,snap(),17.8+i*.12,1)
put(sfx,pop(),18.55,1); put(sfx,ding(2400),18.6,.4)
put(sfx,draw_scratch(.4),19.8,1); put(sfx,door(),20.6,1); put(sfx,shimmer(1.4),20.8,1.4)
put(sfx,whoosh(.6),21.4,1)
for i in range(8): put(sfx,pop(),21.72+i*.06,.6)
put(sfx,ding(1046),23.1,.5); put(sfx,riser(.7),24.12); put(sfx,boom(),24.82,1.1)
put(sfx,whoosh(.6),25.6,1); put(sfx,drone(7.8,41),25.92,.9)
put(sfx,draw_scratch(1.4),26.0,1); put(sfx,riser(.4),26.8); put(sfx,hit(.9),27.2); put(sfx,shimmer(1.0),27.3,1.2)
put(sfx,whoosh(.4),29.7,.6)
put(sfx,whoosh(.4,.9),31.1); put(sfx,hit(.8),31.3); put(sfx,hit(.7),32.06); put(sfx,counter(1.4),32.1,1)
for t in [30.0,30.7,32.9]: put(sfx,heartb(),t,.8)
put(sfx,riser(2.7,1.1),33.7); 
for t in [33.8,34.5,35.2,35.7,36.1]: put(sfx,heartb(),t,.9)
put(sfx,boom(),36.44,1.3); put(sfx,shimmer(1.6),36.5,1.4)
for t,g in [(36.95,.6),(37.25,.5),(37.55,.4)]: put(sfx,hit(g),t)
put(sfx,whoosh(.8),37.9,.5)

def glitchs(sec=.12): n=noise(sec); return np.repeat(n[::30],30)[:len(n)]*.3*env(len(n),.001,.06)
for g in [3.54,8.56,10.32,13.12,15.02,17.44,25.92,29.78,33.7]: put(sfx,glitchs(),g-.05,1); put(sfx,whoosh(.3,.7),g-.2)
for i in range(8): put(sfx,snap(),33.8+i*.2,1.2); put(sfx,glitchs(.06),33.8+i*.2,.7)

for i in range(6): put(sfx,whoosh(.4,.7),1.5+i*.1)
for i in range(6): put(sfx,whoosh(.6,.8),5.5+i*.22)
for i in range(4): put(sfx,whoosh(.5,.6),10.67+i*.18)
put(sfx,whoosh(.4),13.75,1); put(sfx,hit(.8),13.85)
for i in range(6): put(sfx,pop(),14.25+i*.12,.8); put(sfx,ding(1900),14.6+i*.12,.25)
put(sfx,whoosh(.5),18.95,1); put(sfx,whoosh(.3),28.7,1)
for i in range(10): put(sfx,whoosh(.35,.5),21.72+i*.12)
for i in range(12): put(sfx,snap(),33.7+i*.2,1)
# ---------- music: khaleeji percussion 100 BPM, sections
b=60/100
def doum(): return sweep(110,52,.4)*env(int(.4*SR),.002,.13)*.9
def tak(): n=noise(.1); return (n-sm(n,8))*env(len(n),.0005,.03)*.35
def clap():
    n=noise(.15); x=n-sm(n,4); e=np.zeros(len(n))
    for o in (0,.008,.017): i=int(o*SR); e[i:]+=env(len(n)-i,.0005,.03)
    return x*e*.25
def bass(f,sec): t=np.arange(int(sec*SR))/SR; return np.tanh(2*np.sin(2*np.pi*f*t))*np.exp(-t/.3)*.28
def pluck(f,sec=1.0):
    n=int(sec*SR); p=int(SR/f); buf=rng.uniform(-1,1,p); out=np.zeros(n)
    for i in range(n): out[i]=buf[i%p]; buf[i%p]=.5*(buf[i%p]+buf[(i+1)%p])*.995
    return out*.22
pat=['D','.','T','C','D','T','C','.']
scale=[146.8,164.8,174.6,196.0,220.0,233.1,261.6,293.7]  # D hijaz-ish
def section(t0,t1,full=True,mel=False):
    t=t0; bar=0
    while t<t1-.01:
        for s,k in enumerate(pat):
            tt=t+s*b/2
            if tt>=t1: break
            if k=='D': put(mus,doum(),tt); put(mus,bass([36.7,36.7,43.6,41.2][bar%4],.45),tt)
            if full and k=='T': put(mus,tak(),tt)
            if full and k=='C': put(mus,clap(),tt); put(mus,clap(),tt+b/4,.5)
            if mel and s in (0,3,5): put(mus,pluck(scale[(bar*3+s)%8]),tt,.8)
        t+=4*b; bar+=1
section(4.62,13.0,True,False)
section(13.12,21.6,True,True)
section(21.72,24.8,True,True)
for k,f in enumerate([146.8,220,293.7,349.2]): put(mus,pluck(f,1.6),24.82+k*.05,1.2)
section(25.92,29.7,False,True)
section(36.44,41.0,True,True)
put(mus,drone(21.3,55),4.62,.4)
# duck under VO
a=np.abs(vo); w=int(.08*SR); e=np.convolve(a,np.ones(w)/w,'same'); e=np.clip(e/(e.max()+1e-9)*4,0,1)
mix=vo*1.0+mus*(1-.55*e)*.8+sfx*(1-.3*e)*.8
fo=int(.5*SR); mix[-fo:]*=np.linspace(1,0,fo)
mix/=np.abs(mix).max()*1.12
with wave.open('mix.wav','wb') as wv:
    wv.setnchannels(1); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((mix*32767).astype(np.int16).tobytes())
print('ok')
