import numpy as np, subprocess, wave
SR=48000; DUR=17.5; N=int(SR*DUR); rng=np.random.default_rng(7)
def load(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','s16le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(r,np.int16).astype(np.float32)/32768
vo_src=load('../audio/vo.mp3'); vo=np.zeros(N); sfx=np.zeros(N); mus=np.zeros(N)
def put(buf,x,t,g=1.0):
    i=int(t*SR); x=x[:max(0,N-i)]; buf[i:i+len(x)]+=x*g
def seg(a,b,at):
    x=vo_src[int(a*SR):int(b*SR)].copy(); f=int(.02*SR); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f); put(vo,x,at)
for a,b,at in [(0,5.40,0),(23.58,25.36,8.5),(26.58,28.40,10.28),(28.88,32.52,12.4)]: seg(a,b,at)
def env(n,a,d): t=np.arange(n)/SR; return np.minimum(1,t/max(a,1e-4))*np.exp(-t/d)
def lp(x,k):  # one-pole lowpass, k in 0..1
    y=np.zeros_like(x); s=0
    for i in range(len(x)): s+=k*(x[i]-s); y[i]=s
    return y
def noise(sec): return rng.standard_normal(int(sec*SR))
def sweep(f0,f1,sec):
    t=np.arange(int(sec*SR))/SR; f=f0*(f1/f0)**(t/sec); return np.sin(2*np.pi*np.cumsum(f)/SR)
def whoosh(sec=.45,up=True):
    n=noise(sec); t=np.linspace(0,1,len(n)); e=np.sin(np.pi*t**(.6 if up else 1.4))**2
    from numpy.fft import rfft,irfft
    return np.convolve(n,np.ones(6)/6,'same')*e*.35 - np.convolve(n,np.ones(40)/40,'same')*e*.6
def hit(big=1.0):
    s=sweep(120,38,1.6)*env(int(1.6*SR),.002,.45)*0.9
    c=noise(.5)*env(int(.5*SR),.001,.06)*.5
    out=np.zeros(int(1.6*SR)); out+=s; out[:len(c)]+=np.convolve(c,np.ones(3)/3,'same'); return out*big
def boom(): x=hit(1.2); x+= sweep(60,28,1.6)*env(int(1.6*SR),.01,.9)*.8; return x
def snap(): return noise(.12)*env(int(.12*SR),.0005,.018)*.6
def ding(): t=np.arange(int(1.2*SR))/SR; return (np.sin(2*np.pi*1760*t)+.5*np.sin(2*np.pi*2640*t)+.3*np.sin(2*np.pi*3520*t))*np.exp(-t/.35)*.22
def blip(f): t=np.arange(int(.05*SR))/SR; return np.sign(np.sin(2*np.pi*f*t))*np.exp(-t/.015)*.08
def glitch(sec=.07): n=noise(sec); return np.repeat(n[::40],40)[:len(n)]*.25
def riser(sec):
    n=noise(sec); t=np.linspace(0,1,len(n)); return (n-np.convolve(n,np.ones(30)/30,'same'))*t**2.2*.35 + sweep(200,1200,sec)*t**3*.12
def revswell(sec=.5): x=riser(sec); return x*1.3
def drone(sec,f=55):
    t=np.arange(int(sec*SR))/SR; x=(np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.5*t+1)+.3*np.sin(2*np.pi*f*2.01*t))*.18
    e=np.minimum(1,t/.6)*np.minimum(1,(sec-t)/.3); return x*e
def heart():
    x=np.zeros(int(.5*SR)); a=sweep(70,40,.18)*env(int(.18*SR),.002,.06); x[:len(a)]+=a; i=int(.22*SR); x[i:i+len(a)]+=a*.7; return x*.9
# ---- SFX placement
put(sfx,drone(2.8,49),0,.9)
for f in range(30,81):
    if f%17<2: put(sfx,glitch(),f/30,1)
for k,t in enumerate(np.arange(.65,2.7,.13)): put(sfx,blip(900+300*(k%4)),t,1)
put(sfx,whoosh(.35),2.55,.9)
put(sfx,revswell(.5),3.18,.8); put(sfx,hit(1.1),3.68)
put(sfx,hit(.8),4.76)
put(sfx,whoosh(.5),5.15,1)
for i in range(5):
    t=5.4+i*.62; put(sfx,whoosh(.28),t-.12,.8); put(sfx,snap(),t,1)
put(sfx,ding(),5.4+2*.62+.2)
put(sfx,whoosh(.6),8.25,1); put(sfx,riser(2.5),8.50,.7)
put(sfx,boom(),11.02,1.1)
put(sfx,drone(3.4,41),12.40,1)
for t in [12.75,13.45,14.15,14.85]: put(sfx,heart(),t,.9)
put(sfx,whoosh(.9),13.65,.7); put(sfx,hit(.7),14.55)
for t in [15.1,15.25]: put(sfx,glitch(.05),t,.8)
put(sfx,riser(.9),14.90,.6); put(sfx,boom(),15.78,1.25)
put(sfx,whoosh(.4),15.90,.8)
for t,g in [(16.0,.6),(16.35,.45),(16.65,.4)]: put(sfx,hit(g),t)
# ---- Music: khaleeji-flavoured percussion 104 BPM, 5.4 -> 11.6
bpm=104; b=60/bpm
def doum(): return sweep(110,55,.35)*env(int(.35*SR),.002,.12)*.8
def tak(): n=noise(.1); return (n-np.convolve(n,np.ones(8)/8,'same'))*env(len(n),.0005,.03)*.35
def clap():
    n=noise(.15); x=(n-np.convolve(n,np.ones(4)/4,'same')); e=np.zeros(len(n))
    for o in (0,.008,.017): i=int(o*SR); e[i:]+=env(len(n)-i,.0005,.03)
    return x*e*.25
def bass(f,sec): t=np.arange(int(sec*SR))/SR; return np.tanh(2*np.sin(2*np.pi*f*t))*np.exp(-t/.25)*.25
t=5.4; bar=0
while t<12.05:
    for s,(kind) in enumerate(['D','.','T','C','D','T','C','.']):  # 8 eighths per bar (khabiti-ish)
        tt=t+s*b/2
        if tt>=12.05: break
        if kind=='D': put(mus,doum(),tt); put(mus,bass(41.2 if bar%2==0 else 49,.4),tt)
        if kind=='T': put(mus,tak(),tt)
        if kind=='C': put(mus,clap(),tt); put(mus,clap(),tt+b/4,.5)
    t+=4*b; bar+=1
mus[int(5.4*SR):int(12.1*SR)]+=drone(6.7,55)[:int(6.7*SR)]*.5
# oud-like pluck at roof
def pluck(f,sec=1.2):
    n=int(sec*SR); p=int(SR/f); buf=rng.uniform(-1,1,p); out=np.zeros(n)
    for i in range(n): out[i]=buf[i%p]; buf[i%p]=.5*(buf[i%p]+buf[(i+1)%p])*.996
    return out*.3
for k,f in enumerate([146.8,220,293.7]): put(mus,pluck(f),11.02+k*.06)
mus[int(12.1*SR):int(12.4*SR)]=0
# ---- duck music+sfx bed under VO
a=np.abs(vo); w=int(.08*SR); e=np.convolve(a,np.ones(w)/w,'same'); e=np.clip(e/ (e.max()+1e-9)*4,0,1)
duck=1-.55*e
mix=vo*1.0 + mus*duck*.9 + sfx*(1-.3*e)*.85
fo=int(.3*SR); mix[-fo:]*=np.linspace(1,0,fo)
mix/=np.abs(mix).max()*1.12
with wave.open('mix.wav','wb') as wv:
    wv.setnchannels(1); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((mix*32767).astype(np.int16).tobytes())
print('ok')
