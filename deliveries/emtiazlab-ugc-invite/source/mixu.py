import json, wave, sys, numpy as np, scipy.signal as ss
exec(open('../v4/lib2.py').read())
def st2(l, r): return np.stack([l, r], 1)
def ringback():
    t = tt(.42); x = (np.sin(2*np.pi*425*t) + .5*np.sin(2*np.pi*450*t)) * np.minimum(1, t/.01) * np.minimum(1, (.42-t)/.02)
    return bp(x, 300, 3400) * .32
def hangup():
    o = np.zeros(int(.6*SR))
    for k, f in enumerate([620, 520, 440]):
        t = tt(.11); x = np.sin(2*np.pi*f*t) * np.minimum(1, t/.005) * np.minimum(1, (.11-t)/.01); i = int(k*.16*SR); o[i:i+len(x)] += x
    return bp(o, 300, 3400) * .3
def pings(n, d, f1, f2, amp, tspread, dec=(0.015, .1), tail=.0):
    L = np.zeros(int(d*SR)); R = np.zeros(int(d*SR))
    for k in range(n):
        ti = rng.exponential(tspread) if rng.random() > tail else rng.uniform(0, d*.8)
        if ti > d - .15: continue
        f = rng.uniform(f1, f2); dc = rng.uniform(*dec); t = tt(min(.4, dc*6))
        x = (np.sin(2*np.pi*f*t) + .4*np.sin(2*np.pi*f*2.76*t)) * np.exp(-t/dc) * amp * rng.uniform(.3, 1) * np.exp(-ti/(tspread*3+1e-9))
        p = rng.uniform(-.8, .8); i = int(ti*SR); j = min(len(L), i+len(x))
        L[i:j] += x[:j-i]*min(1, 1-p); R[i:j] += x[:j-i]*min(1, 1+p)
    return st2(L, R)
def crack(g=1.0, big=False):
    d = .9 if big else .6; t = tt(d); n = rng.standard_normal(len(t))
    burst = hp(n, 2500) * np.exp(-t/.012) * 1.1
    crunch = bp(n, 250, 1600) * np.exp(-t/(.05 if big else .03)) * .7
    low = np.sin(2*np.pi*np.cumsum(90*np.exp(-t*20)+45)/SR) * np.exp(-t/.12) * (.9 if big else .5)
    m = burst + crunch + low
    p = pings(40 if big else 18, d, 2500, 9500, .35, .05 if big else .03)
    return st2(m, m) + p * 1.2 * g
O=1.0; T=lambda v:v/0.93+O; D=T(41.42)+1.9; N=int(D*SR)
L=np.zeros(N); R=np.zeros(N)
def add(x,t,g=1.0,pan=0.0,M=None):
    a,b=(L,R) if M is None else M
    i=int(t*SR); j=min(N,i+len(x))
    if i>=N or j<=i: return
    if x.ndim==2: a[i:j]+=x[:j-i,0]*g; b[i:j]+=x[:j-i,1]*g
    else: a[i:j]+=x[:j-i]*g*min(1,1-pan); b[i:j]+=x[:j-i]*g*min(1,1+pan)
# ---- SFX ----
cuts=[2.66,4.62,8.94,12.14,15.58,16.92,18.40,19.64,22.74,27.22,31.28,36.18]
for k,c in enumerate(cuts):
    w=whoosh(.45,300,3500,.5,-.5 if k%2 else .5,.5 if k%2 else -.5,.6); add(w,T(c)-.22,.35)
cards=[2.66,4.62,6.56,8.94,11.02,12.14,14.0,15.58,16.92,18.40,19.64,21.28,22.74,23.64,24.94,27.22,27.6,28.76,31.28,33.56]
for c in cards: add(pop(820,.4,.12),T(c),.22)
# REC beep at start
tb=tt(.12); add(np.sin(2*np.pi*1400*tb)*np.exp(-tb/.05),0.02,.22); add(np.sin(2*np.pi*1400*tb)*np.exp(-tb/.05),0.18,.22)
add(riser(.38,.2),0.0,.5); add(boom(.7),.38,1.0); add(crack(1.0,True),.38,.55); add(impact(.8),.38,.6); add(whoosh(.4,200,5000,.6,-.6,.6,.3),.25,.5); add(impact(.6),.62,.45)
add(impact(.5),T(1.78),.25)
for i in range(6): add(click(.3),T(31.28)+i*.12,.35)   # collage tiles
for i in range(3): add(pop(700+i*150,.4,.14),T(38.96)+i*.18,.3)
add(chime(1320,.2,1.6),T(39.6),.5)
fx=np.stack([L,R],1); L[:]=0; R[:]=0
# ---- soft music bed (90 bpm, warm) ----
bt=60/90; bar=bt*4; prog=[[220,261.63,329.63],[174.61,220,261.63],[261.63,329.63,392],[196,246.94,293.66]]
nb=int(D/bar)+1
for k in range(nb):
    tb_=k*bar; ch=prog[k%4]; pl=min(bar+.4,D-tb_); 
    if pl<=0: break
    tp=tt(pl); pad=np.zeros(len(tp))
    for f in ch:
        for dt in (-.004,.004): pad+=np.sin(2*np.pi*f*(1+dt)*tp)+.3*np.sin(4*np.pi*f*(1+dt)*tp)
    pad*=np.minimum(1,tp/.5)*np.minimum(1,(pl-tp)/.4); add(lp(pad,1500),tb_,.05,-.2); add(lp(pad,1500),tb_+.012,.05,.2)
    bf=ch[0]/2; tn=tt(bar); add(np.sin(2*np.pi*bf*tn)*np.exp(-tn/1.2)*np.minimum(1,tn/.01),tb_,.22)
    for s in range(8):
        ts=tb_+s*bt/2
        if ts<T(2.66) or ts>T(41.2): continue
        f=ch[[0,1,2,1][s%4]]*2; tn=tt(.5)
        add((np.sin(2*np.pi*f*tn)+.25*np.sin(4*np.pi*f*tn))*np.exp(-tn/.18)*np.minimum(1,tn/.003),ts,.07,.4 if s%2 else -.4)
    for s in range(4):
        ts=tb_+s*bt
        if ts<T(2.66) or ts>T(36.0): continue
        tk=tt(.3); kick=np.sin(2*np.pi*np.cumsum(50+70*np.exp(-tk*30))/SR)*np.exp(-tk/.16)
        if s in (0,2): add(kick,ts,.35)
        add(hp(rng.standard_normal(int(.06*SR)),7000)*np.exp(-tt(.06)/.015),ts+bt/2,.05,.3)
mus=np.stack([L,R],1)
fo=np.ones(N); i0=int((D-1.6)*SR); fo[i0:]=np.linspace(1,0,N-i0); mus*=fo[:,None]
# ---- VO ----
w=wave.open('voB.wav'); x=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768
x=hp(x,80); vo=np.zeros(N); i=int(O*SR); j=min(N,i+len(x)); vo[i:j]=x[:j-i]
fr=int(.02*SR); rms=np.sqrt(np.convolve(vo**2,np.ones(fr)/fr,'same')); h=(np.convolve((rms>.01).astype(float),np.ones(int(.25*SR)),'same')>0).astype(float)
env=np.zeros(N); g=0.; aA=1-np.exp(-1/(.06*SR)); aR=1-np.exp(-1/(.35*SR))
for k in range(0,N,48): g+=(aA if h[k]>g else aR)*48*(h[k]-g); g=min(1,max(0,g)); env[k:k+48]=g
fx/=np.max(np.abs(fx)); mus/=np.max(np.abs(mus)); v=vo/np.max(np.abs(vo))
gm=1-(1-10**(-10/20))*env; gs=1-(1-10**(-5/20))*env
mix=mus*.1*gm[:,None]+fx*.5*gs[:,None]+v[:,None]*.95
mix=np.tanh(mix*1.05)/1.05; mix/=np.max(np.abs(mix))*1.05
o=wave.open('mixu.wav','wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix*32767).astype('<i2').tobytes()); o.close()
print('ok',D)
