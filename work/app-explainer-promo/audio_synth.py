import numpy as np, wave
SR=48000; T=46.0; N=int(SR*T); t=np.arange(N)/SR
rng=np.random.default_rng(7)
def save(name,x):
    x=np.clip(x,-1,1); d=(x*32767).astype(np.int16)
    w=wave.open(name,'wb'); w.setnchannels(2 if x.ndim==2 else 1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(d.T.copy().tobytes() if x.ndim==2 else d.tobytes()); w.close()
def lp(x,a): # one-pole lowpass, a in (0,1)
    y=np.empty_like(x); s=0.
    for i in range(len(x)): s+=a*(x[i]-s); y[i]=s
    return y
hz=lambda m:440*2**((m-69)/12)
# ---------- calm music: soft pads + sparse bell arpeggio ----------
chords=[[57,64,67,71,76],[53,60,64,69,72],[48,55,59,64,67],[55,59,62,66,69]]  # Am9 Fmaj7 Cmaj7 G
L=np.zeros(N); R=np.zeros(N); dur=5.75
for k in range(int(T/dur)+1):
    s0=k*dur; c=chords[k%4]; i0=int(s0*SR); i1=min(N,int((s0+dur+2.5)*SR))
    if i0>=N: break
    tt=t[i0:i1]-s0; env=np.minimum(1,tt/2.2)*np.exp(-np.maximum(0,tt-dur)/0.9)
    for j,m in enumerate(c):
        f=hz(m); det=1.003
        v=(np.sin(2*np.pi*f*tt)+.5*np.sin(2*np.pi*f*det*tt+j)+.18*np.sin(2*np.pi*2*f*tt))*env*.06
        L[i0:i1]+=v*(1-.12*j/4); R[i0:i1]+=v*(.88+.12*j/4)
    sub=np.sin(2*np.pi*hz(c[0]-12)*tt)*env*.08; L[i0:i1]+=sub; R[i0:i1]+=sub
# bells: slow arpeggio every 0.72s, very soft
step=0.72
for n in range(int(T/step)):
    s0=n*step+0.36; c=chords[int(s0/dur)%4]; m=c[[1,3,4,2,3,1,4,2][n%8]]+12
    i0=int(s0*SR); i1=min(N,i0+int(2.2*SR)); tt=t[i0:i1]-s0
    v=(np.sin(2*np.pi*hz(m)*tt)+.25*np.sin(2*np.pi*hz(m)*2.01*tt))*np.exp(-tt*2.6)*np.minimum(1,tt*200)*.035
    p=.5+.35*np.sin(n*1.7); L[i0:i1]+=v*(1-p)*2*.7; R[i0:i1]+=v*p*2*.7
mus=np.stack([L,R]); mus*=np.minimum(1,t/2.5)*np.minimum(1,(T-t)/2.5)
save('music.wav',mus/np.abs(mus).max()*.7)
# ---------- SFX ----------
sfx=np.zeros(N)
def put(x,at,g=1.):
    i=int(at*SR); j=min(N,i+len(x)); sfx[i:j]+=x[:j-i]*g
def whoosh(d=.55,lo=.02,hi=.35):
    n=int(d*SR); tt=np.arange(n)/n; nz=rng.standard_normal(n)
    a=lo+(hi-lo)*np.sin(np.pi*tt)**2  # sweeping filter
    y=np.empty(n); s=0.; s2=0.
    for i in range(n): s+=a[i]*(nz[i]-s); s2+=a[i]*(s-s2); y[i]=s2
    return y*np.sin(np.pi*tt)**1.5/np.abs(y).max()
def pop(f0=900,f1=260,d=.12):
    n=int(d*SR); tt=np.arange(n)/SR; f=f1+(f0-f1)*np.exp(-tt*45)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*28)
def tick(f=2600):
    n=int(.03*SR); tt=np.arange(n)/SR; return (np.sin(2*np.pi*f*tt)+.4*rng.standard_normal(n))*np.exp(-tt*260)
def chime(base=76):
    n=int(1.6*SR); tt=np.arange(n)/SR; y=np.zeros(n)
    for k,m in enumerate([base,base+4,base+7,base+12]):
        o=int(k*.07*SR); y[o:]+=np.sin(2*np.pi*hz(m)*tt[:n-o])*np.exp(-tt[:n-o]*3.2)
    return y/4
for at,d in [(3.48,.45),(6.8,.45),(8.95,.5),(10.95,.7),(11.55,.9),(37.3,.6),(41.0,.7)]: put(whoosh(d),at,.55)
for at in [3.22,8.55,13.18]: put(pop(),at,.55)
for at in [13.7,43.9]: put(pop(1200,500,.09),at,.35)
for at in [14.74,22.54,25.02,31.4]: put(pop(700,300,.1),at+.15,.4); put(tick(3200),at+.3,.25)
for at in [6.25,7.9]: put(whoosh(.22,.05,.5),at,.35)
put(pop(500,90,.18),2.72,.5)              # app snaps shut
for k in range(15): put(tick(),39.42+k*1.1/15,.22)  # number typing
put(chime(76),9.55,.45); put(chime(81),41.7,.45)
save('sfx.wav',sfx/np.abs(sfx).max()*.8)
print('ok')
