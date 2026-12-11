import numpy as np, scipy.signal as ss, wave
import json
PL=json.load(open('vo/plan.json'));AN=PL['anchors']
SR=48000; D=float(PL['D']); N=int(SR*D)
def M(t):
    for (a,b),(c,d) in zip(AN,AN[1:]):
        if t<=c: return b+(t-a)*(d-b)/(c-a)
    return AN[-1][1]
rng=np.random.default_rng(7)
def t_(d): return np.arange(int(SR*d))/SR
def env(n,a=.005,r=.2,shape=3):
    x=np.ones(n); na=max(1,int(a*SR)); x[:na]=np.linspace(0,1,na)
    tt=np.arange(n)/SR; x*=np.exp(-tt/max(r,1e-3)*shape/3); return x
def lp(x,fc,o=2): b,a=ss.butter(o,fc/(SR/2)); return ss.lfilter(b,a,x)
def hp(x,fc,o=2): b,a=ss.butter(o,fc/(SR/2),'high'); return ss.lfilter(b,a,x)
def bp(x,f1,f2,o=2): b,a=ss.butter(o,[f1/(SR/2),f2/(SR/2)],'band'); return ss.lfilter(b,a,x)
mus=np.zeros((N,2)); sfx=np.zeros((N,2))
def add(buf,sig,at,g=1.0,pan=0.0):
    if buf is sfx: at=M(at)
    i=int(at*SR)
    if i>=N: return
    if sig.ndim==1: sig=np.stack([sig*(1-max(0,pan)),sig*(1+min(0,pan))],1)
    j=min(N,i+len(sig)); buf[i:j]+=sig[:j-i]*g
mtof=lambda m:440*2**((m-69)/12)
BPM=96; beat=60/BPM
# ---------- MUSIC ----------
# hook 0-5: low drone + ticking pulse
dr=t_(M(5.0)); drone=(np.sin(2*np.pi*mtof(38)*dr)+.5*np.sin(2*np.pi*mtof(45)*dr))*np.linspace(.2,1,len(dr))*.18
add(mus,lp(drone,400),0)
for k in range(int(M(5.0)/ (beat/2))):
    tk=t_(.05); add(mus,hp(rng.standard_normal(len(tk)),5000)*env(len(tk),.001,.02)*.12,k*beat/2,pan=(.3 if k%2 else -.3))
# main 5-60 : progression Fmaj7 - C/E - Dm7 - Gsus (each 2 bars)
prog=[[53,57,60,64],[52,55,60,67],[50,57,60,65],[55,60,62,67]]
bass=[41,40,38,43]
start=M(5.0); bar=4*beat
def pad(notes,d):
    tt=t_(d); x=np.zeros(len(tt))
    for m in notes:
        for det in (-.07,.07): x+=ss.sawtooth(2*np.pi*mtof(m+det)*tt)
    x=lp(x,1400)*.05; e=np.minimum(1,tt/.4)*np.minimum(1,(d-tt)/.4); return x*e
def pluck(m,d=.5):
    tt=t_(d); x=(np.sin(2*np.pi*mtof(m)*tt)+.35*np.sin(4*np.pi*mtof(m)*tt))*env(len(tt),.002,.18); return x*.11
def kick():
    tt=t_(.35); f=50+90*np.exp(-tt*30); return np.sin(2*np.pi*np.cumsum(f)/SR)*env(len(tt),.001,.25)*.5
def hat():
    tt=t_(.06); return hp(rng.standard_normal(len(tt)),7000)*env(len(tt),.001,.03)*.06
tcur=start; ci=0
while tcur<D:
    ch=prog[ci%4]; dur=2*bar
    add(mus,pad(ch,dur+.4),tcur,1.0)
    tb=t_(dur); bl=np.sin(2*np.pi*mtof(bass[ci%4]-12)*tb)*.16*np.minimum(1,tb/.05); add(mus,lp(bl,200)*np.minimum(1,(dur-tb)/.1),tcur)
    arp=[ch[0]+12,ch[1]+12,ch[2]+12,ch[3]+12,ch[2]+12,ch[1]+12,ch[3]+12,ch[2]+12]
    for k in range(16):
        add(mus,pluck(arp[k%8]),tcur+k*beat/2,pan=(.35 if k%2 else -.35))
        if k%4==0: add(mus,kick(),tcur+k*beat/2)
        add(mus,hat(),tcur+k*beat/2+beat/4,pan=.2)
    tcur+=dur; ci+=1
# music automation: lower under 30% scene pause (12.9-13.5), riser to 13.5
tt=np.arange(N)/SR
g=np.ones(N)
g*=np.where((tt>M(12.8))&(tt<M(13.5)),np.interp(tt,[M(12.8),M(13.0),M(13.5)],[1,.25,.25]),1)
g*=np.where((tt>=M(13.5))&(tt<M(14.2)),np.interp(tt,[M(13.5),M(14.2)],[.6,1.15]),1)
g*=np.where((tt>=M(14.2))&(tt<M(19)),1.15,1)
g*=np.where(tt>D-2,np.interp(tt,[D-2,D],[1,0]),1)
mus*=g[:,None]
# riser into 13.5
rs=t_(1.2); riser=bp(rng.standard_normal(len(rs)),300,3000)*np.linspace(0,1,len(rs))**2*.25
add(mus,riser,M(13.5)-1.2)
# ---------- SFX ----------
def whoosh(d=.45,f1=400,f2=3000,g=.5):
    tt=t_(d); n=rng.standard_normal(len(tt)); fc=np.geomspace(f1,f2,len(tt))
    out=np.zeros(len(tt)); blk=512
    for i in range(0,len(tt),blk):
        seg=n[max(0,i-2048):i+blk]; y=bp(seg,max(50,fc[i]*.5),min(20000,fc[i]*1.5))[-len(n[i:i+blk]):]; out[i:i+blk]=y
    e=np.sin(np.pi*np.linspace(0,1,len(tt)))**1.5; return out*e*g
def impact(g=.9):
    tt=t_(1.2); f=40+60*np.exp(-tt*12); b=np.sin(2*np.pi*np.cumsum(f)/SR)*env(len(tt),.001,.6)
    n=lp(rng.standard_normal(len(tt)),1500)*env(len(tt),.001,.08)*.6; return (b+n)*g
def ring(d=.9):
    tt=t_(d); x=(np.sin(2*np.pi*1200*tt)+np.sin(2*np.pi*1500*tt))*.5
    am=(np.sin(2*np.pi*20*tt)>0).astype(float); gate=((tt%0.45)<0.32).astype(float); return x*am*gate*.12*np.minimum(1,(d-tt)/.05)
def tick(f=2200,g=.25):
    tt=t_(.04); return np.sin(2*np.pi*f*tt)*env(len(tt),.0005,.01)*g
def key(g=.18):
    tt=t_(.03); return hp(rng.standard_normal(len(tt)),2500)*env(len(tt),.0005,.008)*g
def pop(f=900,g=.35):
    tt=t_(.12); fr=f*(1+1.5*np.exp(-tt*60)); return np.sin(2*np.pi*np.cumsum(fr)/SR)*env(len(tt),.001,.05)*g
def chime(base=1320,g=.22):
    tt=t_(1.0); x=sum(np.sin(2*np.pi*base*r*tt)*(1/(i+1)) for i,r in enumerate([1,1.5,2.0,3.0])); return x*env(len(tt),.002,.35)*g
def shimmer(g=.18):
    out=np.zeros(int(SR*.8))
    for k in range(8):
        c=chime(1800+k*240,.5)[:int(SR*.5)]; i=int(k*.04*SR); out[i:i+len(c)]+=c[:len(out)-i]
    return out*g
def shutter():
    a=hp(rng.standard_normal(int(SR*.03)),1500)*.5; b=hp(rng.standard_normal(int(SR*.05)),1200)*env(int(SR*.05),.001,.03)*.6
    out=np.zeros(int(SR*.15)); out[:len(a)]+=a; out[int(SR*.07):int(SR*.07)+len(b)]+=b; return out
def engine(d=1.7):
    tt=t_(d); f=60+40*tt/d; x=ss.sawtooth(2*np.pi*np.cumsum(f)/SR)*.5+lp(rng.standard_normal(len(tt)),300)
    return lp(x,500)*np.minimum(1,tt/.2)*np.minimum(1,(d-tt)/.1)*.18
def paper():
    tt=t_(.5); n=bp(rng.standard_normal(len(tt)),1500,7000); am=.5+.5*np.abs(np.sin(2*np.pi*14*tt)); return n*am*np.sin(np.pi*tt/.5)*.35
def scanbeep():
    tt=t_(.9); return np.sin(2*np.pi*(900+600*tt/.9)*tt)*.06*np.sin(np.pi*tt/.9)
# placement
add(sfx,paper(),0.0,1.0,-.2); add(sfx,whoosh(.4,600,4000,.4),0.85,1,-.3)
add(sfx,impact(.35),1.6); add(sfx,ring(1.1),1.65,1,.15)
add(sfx,whoosh(.25,800,5000,.55),2.98,1,-.5)
add(sfx,engine(1.7),3.2); add(sfx,whoosh(.25,300,3000,.4),4.65)
add(sfx,impact(.9),4.9)
add(sfx,shimmer(.2),5.05); add(sfx,whoosh(.5,300,2000,.35),5.6,1,.4); add(sfx,pop(700,.4),6.75); add(sfx,pop(800,.25),7.3); add(sfx,pop(800,.25),7.7)
add(sfx,whoosh(.35,400,3000,.35),8.7)
for k in range(4): add(sfx,tick(1800+k*200,.22),9.6+k*.7)
add(sfx,whoosh(.35,400,3000,.35),12.6)
add(sfx,whoosh(.35,800,6000,.45),13.2,1,.5); add(sfx,impact(1.0),13.5)
for k in range(10): add(sfx,key(.12),13.75+k*.04)
add(sfx,pop(1000,.3),14.2); add(sfx,pop(1000,.25),14.8); add(sfx,pop(1000,.25),15.4)
add(sfx,shimmer(.22),13.9); add(sfx,shimmer(.18),14.9); add(sfx,whoosh(.6,300,2500,.3),16.1)
add(sfx,whoosh(.7,300,2500,.3),16.9); add(sfx,shimmer(.15),17.8)
add(sfx,whoosh(.35,300,3000,.3),18.75)
add(sfx,whoosh(2.8,200,1200,.18),19.5)
add(sfx,tick(1400,.3),22.8); add(sfx,whoosh(.35,500,4000,.3),23.2); add(sfx,whoosh(.3,1500,6000,.25),24.1)
add(sfx,pop(700,.45),24.5); add(sfx,shimmer(.18),25.3)
add(sfx,whoosh(.4,400,3000,.35),26.6)
for k in range(9): add(sfx,key(),27.6+k*.11)
add(sfx,pop(1200,.3),28.6); add(sfx,chime(1760,.12),28.95)
for k in range(4): add(sfx,pop(900+k*120,.18),29.0+k*.35)
for k in range(8): add(sfx,key(),30.3+k*.11)
add(sfx,pop(1200,.3),31.3); add(sfx,chime(1760,.12),31.75)
add(sfx,whoosh(.35,400,3000,.35),32.65)
add(sfx,tick(1500,.3),34.0); add(sfx,whoosh(.3,300,1500,.3),34.3)
add(sfx,scanbeep(),36.0); add(sfx,shutter(),36.95,1.2); add(sfx,pop(800,.35),37.5); add(sfx,chime(1320,.15),37.6)
add(sfx,whoosh(.4,300,3000,.3),38.7)
add(sfx,whoosh(.8,300,1800,.3),39.3); add(sfx,tick(2000,.2),40.0); add(sfx,tick(2000,.2),41.5)
add(sfx,whoosh(.4,300,2500,.3),43.7)
add(sfx,whoosh(.4,1500,300,.35),44.15); add(sfx,pop(500,.4),44.65)
for k in range(30):
    tk=45.0+k*.085 if k<10 else (45.9+(k-10)*.07 if k<20 else 46.7+(k-20)*.085)
    add(sfx,key(.13),tk)
add(sfx,whoosh(.8,200,1500,.25),47.6); add(sfx,chime(1568,.15),48.5)
add(sfx,whoosh(.4,300,3000,.35),49.6)
add(sfx,pop(600,.45),50.3); add(sfx,pop(700,.35),50.9); add(sfx,pop(750,.35),51.4); add(sfx,tick(1900,.2),51.2)
add(sfx,whoosh(.4,300,3500,.35),53.65,1,-.5)
add(sfx,whoosh(.4,300,2500,.35),54.0)
for k in range(9): add(sfx,pop(700+k*60,.16),54.35+k*.1)
add(sfx,shimmer(.15),55.6); add(sfx,shimmer(.15),56.0); add(sfx,pop(900,.3),58.6); add(sfx,chime(1320,.2),59.0)
np.save("mus.npy",mus);np.save("sfx.npy",sfx)
mix=mus*0.9+sfx*0.8
mix=np.tanh(mix*1.2)/1.2
fade=np.ones(N); fade[:int(.01*SR)]=np.linspace(0,1,int(.01*SR)); mix*=fade[:,None]
mix/=np.max(np.abs(mix))*1.12
for nm,b in [('mix.wav',mix),('music.wav',mus/np.max(np.abs(mus))*.8),('sfx.wav',sfx/np.max(np.abs(sfx))*.8)]:
    w=wave.open(nm,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((b*32767).astype('<i2').tobytes()); w.close()
print('ok')
