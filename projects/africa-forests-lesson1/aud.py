import numpy as np,subprocess,json,glob
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000;D=64.6;N=int(D*SR);rng=np.random.default_rng(3);I=3.2
A="/home/user/find-skills/.claude/skills/media-use/audio/assets/sfx/"
def load(p,ss=None):
    r=subprocess.run(["ffmpeg","-v","error","-i",p,"-ar",str(SR),"-ac","2","-f","f32le","-"],capture_output=True).stdout
    return np.frombuffer(r,np.float32).reshape(-1,2).copy()
def bp(x,lo,hi,o=2):
    s=butter(o,[lo,hi],"band",fs=SR,output="sos") if lo and hi else butter(o,hi or lo,"low" if hi else "high",fs=SR,output="sos"); return sosfilt(s,x,axis=0)
buses={k:np.zeros((N,2),np.float32) for k in("mus","sfx","amb")}
def add(b,x,t,g=1,pan=0):
    if x.ndim==1:x=np.stack([x,x],1)
    i=int(t*SR)
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)]; buses[b][i:i+len(x)]+=x*g*np.array([min(1,1-pan),min(1,1+pan)])
def env(n,a,r):e=np.ones(n);a=int(a*SR);r=int(r*SR);e[:a]=np.linspace(0,1,a);e[-r:]*=np.linspace(1,0,r)**1.5;return e
nt=lambda m:440*2**((m-69)/12)
def norm(x,p=1):return x/np.abs(x).max()*p
L={k:norm(load(A+k+".mp3")) for k in("impact-bass-1","impact-bass-2","riser","pop","chime","sparkle","click-soft","ping","whoosh","whoosh-short","whoosh-cinematic")}
peak={k:np.abs(v).max(1).argmax()/SR for k,v in L.items()};print({k:round(v,2) for k,v in peak.items()})
def fx(k,t,g=.5,pan=0,rate=1,align=False):
    x=L[k]
    if rate!=1:
        n=int(len(x)/rate);x=np.stack([np.interp(np.arange(n)*rate,np.arange(len(x)),x[:,c]) for c in(0,1)],1)
    add("sfx",x,t-(peak[k]/rate if align else 0),g,pan)
# --- synths
def marimba(m,d=.9):
    t=np.arange(int(d*SR))/SR;f=nt(m);return (np.sin(2*np.pi*f*t)*np.exp(-t*7)+.32*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*22)+.1*np.sin(2*np.pi*f*9.6*t)*np.exp(-t*50))*np.minimum(1,t*600)
def kal(m,d=1.6):
    t=np.arange(int(d*SR))/SR;f=nt(m);return (np.sin(2*np.pi*f*t)*np.exp(-t*3.6)+.25*np.sin(2*np.pi*f*2*t)*np.exp(-t*6)+.13*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*26))*np.minimum(1,t*900)
def djem(k):
    t=np.arange(int(.5*SR))/SR
    if k=="b":return np.sin(2*np.pi*(62*t+16*(1-np.exp(-t*28))/28*6))*np.exp(-t*9)+.15*bp(rng.standard_normal(len(t)),200,900)*np.exp(-t*60)
    f=205 if k=="t" else 330;return (np.sin(2*np.pi*f*t)*.6+.35*np.sin(2*np.pi*f*1.59*t))*np.exp(-t*(17 if k=="t" else 32))+bp(rng.standard_normal(len(t)),900,5200)*np.exp(-t*(70 if k=="t" else 48))*(.35 if k=="t" else .9)
def shk():
    n=int(.09*SR);t=np.arange(n)/SR;return bp(rng.standard_normal(n),5500,14000)*np.sin(np.pi*np.minimum(1,t/.07))**2
def pad(ms,d):
    n=int(d*SR);t=np.arange(n)/SR;o=np.zeros((n,2))
    for m in ms:
        for c,dt in((0,-.05),(1,.05)):
            f=nt(m+dt)
            for h in range(1,7):o[:,c]+=np.sin(2*np.pi*f*h*t+rng.random()*6)/h**1.7*(1+.15*np.sin(2*np.pi*.3*t+h))
    return o*env(n,.9,1.2)[:,None]
def swp(d,f0,f1,q=.5,sh=None):  # airy band sweep whoosh
    n=int(d*SR);w=rng.standard_normal((n,2));t=np.linspace(0,1,n);o=np.zeros((n,2));K=14
    cs=np.geomspace(min(f0,f1),max(f0,f1),K);c=f0*(f1/f0)**t
    for f in cs:o+=bp(w,f*.72,min(f*1.35,20000),1)*np.exp(-(np.log(c/f)/.28)**2)[:,None]
    return norm(o*(np.sin(np.pi*t**(sh or 1))**1.6)[:,None])
# --- music  (104 bpm, D major pentatonic, starts on the cut to the map)
bpm=104;b=60/bpm;t0=3.2
ch=[(50,57,62,66),(47,54,62,66),(43,55,59,62),(45,52,57,64)]
arp=[[62,66,69,74,69,66,69,71],[59,66,71,74,71,66,62,66],[55,62,67,71,74,71,67,62],[57,64,69,73,76,73,69,64]]
nb=int((D-t0)/(4*b))+1
add("mus",pad((38,50,57),4.2),-.2,.16)
for k in range(nb):
    T=t0+k*4*b;jungle=(36.8+I)<=T+1e-6;last=T>59+I-1
    add("mus",pad(ch[k%4],4*b+1.1),T,.085)
    t=np.arange(int(b*3.6*SR))/SR;add("mus",np.sin(2*np.pi*nt(ch[k%4][0]-12)*t)*np.exp(-t*1.1)*np.minimum(1,t*80),T,.26)
    for i,m in enumerate(arp[k%4]):
        if jungle and i%2==1 and k%2:continue
        add("mus",kal(m+(12 if i%4==0 else 0)),T+i*b/2+rng.normal()*.004,.15+.05*(i%4==0),(-.35,.35)[i%2])
    if k>=1 and not last:
        for s,d in enumerate("b.ts..tb.bt.s.tt" if not jungle else "b.....t.b...s..."):
            if d!=".":add("mus",djem(d),T+s*b/4+rng.normal()*.003,{"b":.34,"t":.15,"s":.12}[d]*(1 if not jungle else .75),{"b":0,"t":-.25,"s":.25}[d])
        for s in range(16):
            add("mus",shk(),T+s*b/4,(.05,.022,.035,.022)[s%4]*(1 if not jungle else .5),.4)
# --- sfx
v=lambda t,*a,**k:None
fx("impact-bass-2",.45,.75,align=False);x=L["riser"];add("sfx",x[int((peak["riser"]-2.6)*SR):int((peak["riser"]+.1)*SR)]*np.linspace(.1,1,int((peak["riser"]+.1)*SR)-int((peak["riser"]-2.6)*SR))[:,None],.45,.28)
for i,t in enumerate((.5,.66,.82,.98)):fx("whoosh-short",t,.16,rate=1+.1*i)
fx("sparkle",1.15,.22);add("sfx",swp(1.9,250,2600),2.1,.5);fx("impact-bass-1",3.15,.6);add("sfx",swp(1.3,2200,350),3.1,.3)
def pp(vt,g=.42,r=1,pan=0):fx("pop",vt+I,g,pan,r)
pp(2.2);pp(2.5,.3,1.2);pp(2.85,.3,1.35)
pp(5.75,.45,.9);tr=json.load(open("tex/trees.json"))
for key,s,k,q in(("r",5.5,1.9,48),("m",24.1,1.5,34)):
    P=[2,4,7,9,11,14,16]
    for i,o in enumerate(sorted(rng.permutation(tr[key])[:q],key=lambda a:a[2])):
        t=s+o[2]*k+rng.random()*.2;m=marimba(62+P[min(6,int(o[2]*6))]+12*(i%3==0),.35);add("sfx",m,t+I,.05+.04*rng.random(),rng.uniform(-.7,.7))
        n=int(.07*SR);add("sfx",bp(rng.standard_normal(n),1500,7000)*np.exp(-np.arange(n)/SR*60),t+I,.05,rng.uniform(-.7,.7))
def draw(vt,f=1):
    add("sfx",swp(.85,900*f,5200*f,sh=.7),vt+I,.17);fx("ping",vt+.75+I,.13,rate=1.0*f)
for t,f in((11.1,1),(12.45,.9),(14.3,.75),(27.6,1),(28.35,1.12),(29.95,.85),(30.1,.95)):draw(t,f)
fx("impact-bass-1",14.75+I,.33)
for t,d,p in((7.75,1.1,0),(16.05,1.25,.3),(18.95,1.15,-.5),(21.15,1.15,.5),(23.4,1.4,-.2),(26.05,1.4,0),(31.05,1.3,-.4),(33.45,1.2,.4)):add("sfx",swp(d,300,1900,sh=.85),t+I,.42,p)
for t,p in((17.35,0),(19.95,-.1),(22.2,0),(32.4,0),(34.45,0)):pp(t,.42,.95,p);fx("chime",t+.1+I,.13)
for i,t in enumerate((17.4,17.9,20.1,20.3,32.1,32.4,34.7)):pp(t,.22,1.3+.08*i)
pp(24.2,.45,.9)
# leaf wipe + jungle entry
for t in(36.1,36.3,36.55,37.2,37.45):
    n=int(.8*SR);w=bp(rng.standard_normal((n,2)),1400,9000);g=np.abs(bp(rng.standard_normal(n),None,28))**.8;w*=(g/g.max()*np.sin(np.linspace(0,np.pi,n)))[:,None];add("sfx",norm(w),t+I,.3)
add("sfx",swp(1.1,250,1500),36.0+I,.5);add("sfx",swp(1.0,1500,300),37.1+I,.35);fx("impact-bass-2",37.45+I,.6);fx("whoosh-short",38.0+I,.25);fx("sparkle",38.1+I,.16)
fx("whoosh-short",39.7+I,.22,-.2,.8);pp(41.35);pp(42.3)
n=int(.9*SR);t=np.arange(n)/SR;ph=2*np.pi*np.cumsum(260*2**(t/.9*1.6))/SR;add("sfx",np.sin(ph)*env(n,.05,.3)*(.7+.3*np.sin(2*np.pi*14*t)),42.55+I,.07)
sc=[62,64,66,69,71,74,76,78,81,83,86,88]
for i in range(12):add("sfx",marimba(sc[i],.5),43.45+.06*i+I,.16,-.3+.05*i);add("sfx",marimba(sc[i]-12,.6),47.8+.05*i+I,.2,.4-.07*i)
pp(45.0)
for i,m in enumerate((74,69,62)):add("sfx",marimba(m,.8),45.9+.2*i+I,.2)
add("sfx",swp(.5,500,2600),46.8+I,.3);add("sfx",swp(.7,400,1800),47.0+I,.35)
pp(49.2,.25,1.1);pp(51.0,.4,1.3);fx("ping",51.05+I,.22,rate=1.2);pp(52.2,.4,.8);fx("ping",52.4+I,.22,rate=.8);fx("sparkle",52.85+I,.24);add("sfx",swp(.6,1800,400),53.7+I,.33)
for i in range(4):add("sfx",swp(1.3,350,3000,sh=1.4),54.5+.13*i+I,.2,-.5+.3*i)
pp(54.75);pp(55.65)
for i in range(14):fx("click-soft",56.5+I+.36*(i/14)**1.3,.12,rate=1.2)
fx("impact-bass-1",56.75+I,.28);fx("ping",56.85+I,.18,rate=.75);pp(58.2);fx("chime",60.0+I,.22)
# --- ambience
E=lambda k:load(glob.glob("esc/"+k+"*")[0])
def bed(x,a,bb,g,fi=1.,fo=1.,hp=120,lpf=None):
    x=bp(x,hp,None);x=bp(x,None,lpf) if lpf else x;x=x/np.sqrt((x**2).mean());c=int(.6*SR);n=int((bb-a)*SR);o=np.zeros((n+len(x),2));p=0;w=np.ones(len(x));w[:c]=np.sin(np.linspace(0,np.pi/2,c));w[-c:]=np.cos(np.linspace(0,np.pi/2,c))
    while p<n:o[p:p+len(x)]+=x*w[:,None];p+=len(x)-c
    x2=np.roll(o[:n,1],int(.017*SR));o=np.stack([o[:n,0],x2],1);add("amb",o*env(n,fi,fo)[:,None],a+I,g)
bed(E("wind__3-117504-A"),-.3,16.5,.012,1,2);bed(E("sea_waves__5-208810-A"),18.8,36.6,.016,1,1)
bed(E("crickets__3-129678"),36.5,61.4,.011,.8,1,hp=1500);bed(E("chirping_birds__4-223125"),36.4,61.4,.02,.8,1,hp=900)
b1=load(glob.glob("esc/chirping_birds__2-122616*")[0]);add("amb",bp(b1,900,None),37.4+I,.35,.4)
bed(E("rain__1-56311"),40.2,54.3,.034,1.2,1.8,hp=250);bed(E("rain__1-50060"),40.4,54.0,.013,1.2,1.8,hp=1200)
th=load(glob.glob("esc/thunderstorm__5-156999*")[0]);i=int((np.abs(th).max(1)>.3).argmax());add("amb",norm(th[max(0,i-2400):]),40.42+I,.5)
bed(E("wind__3-117504-B"),53.9,59.6,.03,.8,2.2,hp=150)
# --- voice
vo=load("vo_full.wav")[:int(60.12*SR)];vo[-int(.12*SR):]*=np.linspace(1,0,int(.12*SR))[:,None]
vo=bp(vo,85,None);vo+=.22*bp(vo,3200,9000)
e=np.sqrt(sosfilt(butter(1,12,fs=SR,output="sos"),vo[:,0]**2).clip(1e-9));g=np.minimum(1,(e/.11)**-.35);vo=vo*g[:,None]
V=np.zeros((N,2));V[int(I*SR):int(I*SR)+len(vo)]=vo
def rms(x):y=x[np.abs(x).max(1)>.02];return np.sqrt((y**2).mean())
V*=.125/rms(V)
# reverb on music+sfx
n=int(1.5*SR);ir=rng.standard_normal((n,2))*np.exp(-np.arange(n)/SR*4.2)[:,None];ir=bp(ir,300,6000);ir/=np.sqrt((ir**2).sum(0))
def rev(x,w):return x+w*np.stack([fftconvolve(x[:,c],ir[:,c])[:N] for c in(0,1)],1)
m=rev(buses["mus"],.22);s=rev(buses["sfx"],.16);a=buses["amb"]
d=np.sqrt(sosfilt(butter(1,2.5,fs=SR,output="sos"),V[:,0]**2).clip(0));d=np.clip(d/.08,0,1)[:,None]
fade=np.ones(N);k=int(1.3*SR);fade[-k:]=np.linspace(1,0,k)
m=bp(m,38,None);s=bp(s,42,None)
sp=np.convolve(np.abs(s).max(1)[::48],np.ones(5)/5,"same");sl=np.repeat(np.minimum(1,(.34/np.maximum(sp,1e-4))**.6),48)[:N];sl=np.pad(sl,(0,N-len(sl)),"edge")[:,None]
# gentle dip in the speech band under the voice
def dip(x,k):return x-k*d*bp(x,500,3800,1)
Ms=dip(m,.55)*(.42*(1-.58*d));Ss=dip(s*sl,.3)*(.56*(1-.42*d));As=dip(a,.35)*(.85*(1-.4*d))
Ms=Ms*0  # no music (client request)
mix=V+Ms+Ss+As
Q=lambda x:bp(x,300,4000)[:,0]
h=4800;v_=np.sqrt((Q(V)[:N//h*h].reshape(-1,h)**2).mean(1));r_=np.sqrt((Q(Ms+Ss+As)[:N//h*h].reshape(-1,h)**2).mean(1));sel=v_>.03
db=20*np.log10(v_[sel]/r_[sel]);print("voice-over-bed dB  p10/median:",np.percentile(db,10).round(1),np.median(db).round(1))
mix*=fade[:,None]
mix=np.tanh(mix*.9)/.9
import wave
w=wave.open("mix.wav","wb");w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix.clip(-1,1)*32767).astype("<i2").tobytes());w.close()
