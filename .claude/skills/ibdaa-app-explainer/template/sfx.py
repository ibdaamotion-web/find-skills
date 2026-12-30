"""Synthesised sound design (no samples, no music). Run after `node run.js cues`.
python3 sfx.py [--vo vo.wav] [--hook hook_audio.wav --hook-len SEC] [--out mix_raw.wav]
Cue = [name, time, gain, pan] from project.js. Impacts are timed so their peak lands on the given time.
--hook: real sound of the filmed hook; it plays from 0 and everything in the cue sheet/VO is NOT moved
(times in project.js already include the hook). Voice always wins: effects duck under it."""
import numpy as np,json,wave,argparse
from scipy.signal import butter,sosfilt,fftconvolve
ap=argparse.ArgumentParser();ap.add_argument('--vo');ap.add_argument('--hook');ap.add_argument('--hook-len',type=float,default=4);ap.add_argument('--out',default='mix_raw.wav');a_=ap.parse_args()
J=json.load(open('cues.json'));SR=48000;N=int(J['dur']*SR);rng=np.random.default_rng(3)
dry=np.zeros((N+4*SR,2));wet=np.zeros((N+4*SR,2))
T=lambda d:np.arange(int(d*SR))/SR
nz=lambda d:rng.standard_normal(int(d*SR))
def f(x,k,fr):return sosfilt(butter(2,np.array(fr)/(SR/2),k,output='sos'),x)
def nrm(x):return x/(np.abs(x).max()+1e-9)
def whoosh(d=.7,lo=250,hi=4500,pk=.6):
    x=nz(d);n=len(x);u=np.linspace(0,1,n);e=np.where(u<pk,(u/pk)**2.4,((1-u)/(1-pk))**1.6);c=lo*(hi/lo)**np.where(u<pk,u/pk,1-(u-pk)/(1-pk)*.7)
    out=np.zeros(n);l=b=0.
    for i in range(n):
        F=2*np.sin(np.pi*c[i]/SR);h=x[i]-l-.7*b;b+=F*h;l+=F*b;out[i]=b
    return nrm(out*e)
def drop(d,a,b,k):
    t=T(d);ph=2*np.pi*np.cumsum(b+(a-b)*np.exp(-t*k))/SR;return np.sin(ph)
def hit(d=.8,a=150,b=48,g=1):
    t=T(d);return nrm(np.tanh(2*drop(d,a,b,18)*np.exp(-t*7))+.5*f(nz(d),'low',1800)*np.exp(-t*28))
def boom():
    d=3.4;t=T(d);sub=drop(d,120,31,5)*np.exp(-t*1.7);body=f(nz(d),'low',420)*np.exp(-t*2.4)*2.6;cr=f(nz(d),'band',[700,7000])*(np.exp(-t*13)+.18*np.exp(-t*3.2));tick=f(nz(d),'high',3000)*np.exp(-t*90)*1.6
    deb=np.zeros(len(t))
    for _ in range(70):
        i=int((.12+rng.random()**1.6*1.7)*SR);q=f(nz(.05),'band',[900,6000])*np.exp(-T(.05)*90)*rng.random()*(1-i/len(t))*.6;deb[i:i+len(q)]+=q
    return nrm(np.tanh(1.8*(sub*1.1+body+cr*.9+tick+deb)))
def riser(d):
    t=T(d);u=t/d;x=f(nz(d),'high',1200)*u**3*.6;ph=2*np.pi*np.cumsum(90*(12**u))/SR;x+=(np.sin(ph)+.4*np.sign(np.sin(ph*1.007)))*u**2.6*.45*(.6+.4*np.sin(2*np.pi*np.cumsum(5+22*u)/SR));return nrm(x)
def pop(p=1):
    d=.13;t=T(d);return nrm(np.sin(2*np.pi*np.cumsum(420*p+900*p*np.minimum(1,t/.045))/SR)*np.exp(-t*34)*np.minimum(1,t/.002))
def bell(fr,d=1.2,k=4):
    t=T(d);return nrm(sum(a*np.sin(2*np.pi*fr*m*t)*np.exp(-t*k*(1+.6*i)) for i,(m,a) in enumerate([(1,1),(2.01,.45),(3.02,.22),(5.4,.1)]))*np.minimum(1,t/.002))
def shim(d=1):
    x=np.zeros(int(d*SR))
    for _ in range(26):
        s=rng.random()**1.3*(d-.3);q=bell(rng.choice([2093,2637,3136,3951,4186,5274,6272]),.3,16)*rng.random();i=int(s*SR);x[i:i+len(q)]+=q[:len(x)-i]
    return nrm(x)
def click():t=T(.03);return nrm(f(nz(.03),'band',[1500,6000])*np.exp(-t*220)+.5*np.sin(2*np.pi*1900*t)*np.exp(-t*160))
def glass():
    d=1.5;t=T(d);x=f(nz(d),'high',2500)*np.exp(-t*16)
    for _ in range(60):
        i=int(rng.random()**2*.8*SR);q=bell(rng.uniform(2200,8500),.35,rng.uniform(10,26))*rng.random()*.35;x[i:i+len(q)]+=q
    return nrm(x)
def put(x,t,g=.5,pan=0,w=.2,pan2=None):
    i=int(max(0,t)*SR)
    if i>=len(dry):return
    x=x[:len(dry)-i];p=np.linspace(pan,pan if pan2 is None else pan2,len(x));s=np.stack([x*np.cos((p+1)*np.pi/4),x*np.sin((p+1)*np.pi/4)],1)*g*1.2;dry[i:i+len(x)]+=s;wet[i:i+len(x)]+=s*w
WH=[whoosh(.7),whoosh(.5,400,6000),whoosh(.95,160,3000)];cnt={}
def chord(t,g,ns=(523,659,784,1047),d=.07):
    for i,n in enumerate(ns):put(bell(n,1.8,2.6),t+i*d,g,(i-len(ns)/2)*.2,.7)
def ring(t,g,d=1.2):
    q=T(d);put(f((np.sin(2*np.pi*440*q)+np.sin(2*np.pi*480*q))*(np.sin(2*np.pi*20*q)>0)*(np.sin(2*np.pi*1.1*q)>-.2),'low',3000)/2,t,g,w=.3)
CU={ # name: function(time, gain, pan)
'boom':lambda t,g,p:put(boom(),t,g,p,.35),                                   # the one big explosion
'whooshBig':lambda t,g,p:put(whoosh(1.1,250,7500,.42),t-.02,g,-.5,.35,.5),
'whoosh':lambda t,g,p:put(WH[0],t-.42,g,-.7,.15,.7) if not p else put(WH[1],t-.3,g,p,.15,-p),
'suck':lambda t,g,p:put(whoosh(.45,300,7000,.93),t-.42,g),                    # things pulled into the phone
'hit':lambda t,g,p:put(hit(.7,200,52),t,g,p,.3),
'pop':lambda t,g,p:(cnt.__setitem__('pop',cnt.get('pop',0)+1),put(pop(.8+(cnt['pop']%9)*.07),t,g,p or np.sin(cnt['pop']*2.4)*.6)),
'click':lambda t,g,p:put(click(),t,g,p),
'typing':lambda t,g,p:[put(click(),t+i*.085,g,w=.1) for i in range(9)],
'ding':lambda t,g,p:(put(bell(1047,.9,5),t,g,p,.5),put(bell(1568,.9,5),t+.08,g*.8,p,.5)),
'error':lambda t,g,p:put(bell(330,.35,12),t,g,p,.4),
'shimmer':lambda t,g,p:put(shim(1.1),t,g,p,.7),
'chord':lambda t,g,p:chord(t,g),
'riser':lambda t,g,p:put(riser(1),t-1,g),                                     # ends exactly on t
'logo':lambda t,g,p:(put(WH[0],t-.2,.3*g,-.6,.2,.6),put(hit(.5,260,85),t+.62,.45*g,w=.3),put(shim(1.1),t+1,.24*g,w=.7),chord(t+1,.17*g)),
'tap':lambda t,g,p:(put(click(),t,g),put(pop(1.25),t+.01,g*.65),put(bell(1047,1.6,2.6),t+.07,g*.36,w=.7),put(bell(1568,1.6,2.6),t+.17,g*.36,w=.7)),
'glass':lambda t,g,p:(put(glass(),t,g,w=.35),put(hit(.6,220,60),t,g)),
'ring':lambda t,g,p:ring(t,g),
'heartbeat':lambda t,g,p:(put(hit(.25,110,55),t,g),put(hit(.25,95,50),t+.17,g*.65)),
'stars':lambda t,g,p:[put(bell(n,1,5),t+i*.13+.05,g,(i-2)*.3,.5) for i,n in enumerate((659,784,880,1047,1319))],
}
for c in J['cues']:CU[c[0]](c[1],c[2] if len(c)>2 else .3,c[3] if len(c)>3 else 0)
ir=rng.standard_normal((int(1.8*SR),2))*np.exp(-np.arange(int(1.8*SR))/SR*3.6)[:,None];ir=np.stack([f(ir[:,k],'band',[250,6500]) for k in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
sfx=(dry+.9*np.stack([fftconvolve(wet[:,k],ir[:,k])[:len(dry)] for k in(0,1)],1))[:N]
def rd(p):
    w=wave.open(p);assert w.getframerate()==SR and w.getsampwidth()==2,p+': convert to 48 kHz 16-bit WAV first';x=np.frombuffer(w.readframes(10**9),np.int16).reshape(-1,w.getnchannels())/32768.;x=x if x.shape[1]==2 else np.repeat(x[:,:1],2,1);o=np.zeros((N,2));n=min(N,len(x));o[:n]=x[:n];return o
if a_.hook:
    h=rd(a_.hook);t=np.arange(N)/SR;sfx+=h*np.clip(1-(t-a_.hook_len)/1.3,0,1)[:,None]**1.5
v=np.zeros((N,2))
if a_.vo:
    v=rd(a_.vo);env=np.sqrt(np.maximum(1e-12,fftconvolve((v**2).mean(1),np.ones(int(.06*SR))/(.06*SR),'same')));k=int(.12*SR);act=np.clip(fftconvolve(np.clip(env/.05,0,1),np.hanning(k)/np.hanning(k).sum(),'same'),0,1);g=1-.42*act
    for c in J['cues']:
        if c[0]=='boom':i=int(c[1]*SR);n=min(int(.35*SR),N-i);g[i:i+n]=np.maximum(g[i:i+n],np.linspace(1,.6,int(.35*SR))[:n])   # keep the attack of the explosion
    sfx*=g[:,None]
m=np.tanh((sfx*.8+v)*.9);n=int(.5*SR);m[-n:]*=np.linspace(1,0,n)[:,None]
w=wave.open(a_.out,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(m,-1,1)*32767).astype(np.int16).tobytes());print(a_.out,round(N/SR,2),'s')
