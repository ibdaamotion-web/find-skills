import wave,numpy as np,scipy.signal as ss,sys
sys.path.insert(0,'/nonexistent')
SR=48000
def rd(p):
    w=wave.open(p);n=w.getnchannels();x=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768
    return x.reshape(-1,n) if n>1 else x
base=rd('base.wav'); vo=rd('../emz/vo/vo.wav')
b,a=ss.butter(2,80/(SR/2),'high'); vo=ss.lfilter(b,a,vo)
rng=np.random.default_rng(3)
def env(n,a,r): t=np.arange(n)/SR; e=np.exp(-t/r); k=max(1,int(a*SR)); e[:k]*=np.linspace(0,1,k); return e
def bp(x,f1,f2): b,a=ss.butter(2,[f1/(SR/2),f2/(SR/2)],'band'); return ss.lfilter(b,a,x)
def whoosh(d,g):
    n=int(d*SR); x=bp(rng.standard_normal(n),400,5000); return x*np.sin(np.pi*np.linspace(0,1,n))**1.5*g
def impact(g):
    t=np.arange(int(1.2*SR))/SR; f=40+60*np.exp(-t*12); s=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/0.5)
    n=ss.lfilter(*ss.butter(2,1500/(SR/2)),rng.standard_normal(len(t)))*np.exp(-t/0.06)*.6; return (s+n)*g
def chime(base_f,g,d=1.0):
    t=np.arange(int(d*SR))/SR; return sum(np.sin(2*np.pi*base_f*r*t)/(i+1) for i,r in enumerate([1,1.5,2,3]))*np.exp(-t/.35)*g
def shimmer(g):
    o=np.zeros(int(.9*SR))
    for k in range(8): c=chime(1800+k*240,1,.5); i=int(k*.04*SR); o[i:i+len(c)]+=c[:len(o)-i]
    return o*g
def riser(d,g):
    n=int(d*SR); return bp(rng.standard_normal(n),300,3000)*np.linspace(0,1,n)**2*g
U=10.15; S=np.zeros((int(U*SR),2))
def put(sig,u,g=1.0):
    i=int(u*SR); sig=sig if sig.ndim==2 else np.stack([sig,sig],1); j=min(len(S),i+len(sig)); S[i:j]+=sig[:j-i]*g
# music bed from earlier synthesized track, soft
mus=np.load('../emz/mus.npy'); bed=mus[int(30*SR):int(30*SR)+len(S)].copy(); bed/=np.max(np.abs(bed))
fade=np.ones(len(S)); k=int(.4*SR); fade[:k]=np.linspace(0,1,k); fade[-k:]=np.linspace(1,0,k)
# VO clips (Hany): offers line then 30% line
c1=vo[int(23.75*SR):int(26.895*SR)]; c2=vo[int(18.915*SR):int(23.75*SR)]
for c in (c1,c2):
    f=int(.012*SR); c[:f]*=np.linspace(0,1,f); c[-f:]*=np.linspace(1,0,f)
v=np.zeros(len(S)); v[int(1.0*SR):int(1.0*SR)+len(c1)]+=c1; v[int(4.75*SR):int(4.75*SR)+len(c2)]+=c2
# duck bed under VO
act=(np.convolve(v**2,np.ones(960)/960,'same')>1e-4).astype(float); act=np.convolve(act,np.ones(int(.3*SR))/int(.3*SR),'same')>0
dk=1-(1-10**(-12/20))*np.convolve(act.astype(float),np.ones(2400)/2400,'same')
# levels: match VO rms to client's speech level
ref=np.sqrt(np.mean(base[int(20*SR):int(30*SR)]**2))
vr=np.sqrt(np.mean(v[v!=0]**2)); v=v*(ref*1.05/vr)
put(bed*0.12*dk[:,None]*fade[:,None],0)
put(np.stack([v,v],1),0)
put(whoosh(.45,.12),0.0); put(whoosh(.4,.12),4.3); put(riser(1.4,.06),5.95); put(impact(.32),7.38)
put(shimmer(.05),7.45); put(shimmer(.04),8.5); put(chime(1320,.04),8.5); put(whoosh(.4,.1),9.65)
# timeline assembly
Ls=10.0; A_end=38.25; Bsrc=38.25; Bt=37.35+Ls+0.30; seg_t0=37.65
tot=Bt+(len(base)/SR-Bsrc)
out=np.zeros((int(tot*SR)+10,2))
A=base[:int(A_end*SR)].copy(); k=int(.2*SR); A[-k:]*=np.linspace(1,0,k)[:,None]; out[:len(A)]+=A
s0=int(seg_t0*SR); sg=S.copy(); pre=int((A_end-seg_t0)*SR)
out[s0:s0+len(sg)]+=sg
Bp=base[int(Bsrc*SR):].copy(); k=int(.06*SR); Bp[:k]*=np.linspace(0,1,k)[:,None]; i=int(Bt*SR); out[i:i+len(Bp)]+=Bp[:len(out)-i]
pk=np.max(np.abs(out)); out=out/max(pk,1)*0.98 if pk>0.98 else out
w=wave.open('final.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out,-1,1)*32767).astype('<i2').tobytes()); w.close()
print('total',round(tot,3),'ref',round(ref,3))
