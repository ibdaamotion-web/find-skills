# Synthesised SFX track, timed to anim.html. python3 sfx.py out.wav
import sys,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
sr=48000;N=int(85.5*sr);mix=np.zeros((N,2));wet=np.zeros((N,2));rng=np.random.default_rng(4)
T=lambda d:np.arange(int(d*sr))/sr
def add(x,t,g=1,pan=0,rev=.25):
    i=int(t*sr);x=x[:N-i];st=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*g*1.414
    mix[i:i+len(x)]+=st;wet[i:i+len(x)]+=st*rev
def bp(x,a,b):return sosfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x)
def lp(x,a):return sosfilt(butter(2,a,'low',fs=sr,output='sos'),x)
def fade(x,a=.005,b=.02):
    n,m=int(a*sr),int(b*sr);x=x.copy();x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m);return x
def bell(f,d=1.6,br=1):
    t=T(d);return fade(sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in[(1,1,3),(2,.45*br,4.5),(3.01,.22*br,7),(5.4,.1*br,12)]),.002,.1)*.4
def pop(f=520):
    t=T(.14);return fade(np.sin(2*np.pi*(f*t+f*.35*(1-np.exp(-t*40))/40*3))*np.exp(-t*32),.001)*.6
def click(b=1):
    t=T(.05);return fade((bp(rng.normal(size=len(t)),1800,7000)*np.exp(-t*160)*b+np.sin(2*np.pi*950*t)*np.exp(-t*120)*.5),.0005)*.7
def whoosh(d,f0,f1,pk=.6):
    # time-varying state-variable band-pass over noise
    t=T(d);u=t/d;n=rng.normal(size=len(t));f=f0*(f1/f0)**u;env=np.where(u<pk,(u/pk)**2,((1-u)/(1-pk))**1.5)
    o=np.zeros(len(t));l=b=0.;g=2*np.sin(np.pi*f/sr)
    for i in range(len(t)):
        l+=g[i]*b;h=n[i]-l-.75*b;b+=g[i]*h;o[i]=b
    return o/np.abs(o).max()*env*.6
def boom(d=1.6,f=48):
    t=T(d);p=2*np.pi*(f*t+70*(1-np.exp(-t*18))/18);return fade(np.tanh(1.6*np.sin(p)*np.exp(-t*3.2))+lp(rng.normal(size=len(t)),500)*np.exp(-t*22)*1.2,.002,.2)*.6
def shimmer(d=1.8,base=1568):
    x=np.zeros(int((d+1)*sr))
    for i in range(14):
        b=bell(base*[1,1.25,1.5,2,2.5][rng.integers(5)],.9,.4);k=int(rng.uniform(0,d*.6)*sr);x[k:k+len(b)]+=b*rng.uniform(.15,.4)
    return x
def scratch(d):
    t=T(d);n=bp(rng.normal(size=len(t)),1700,6500);am=np.clip(lp(rng.normal(size=len(t)),14),None,None);am=.55+.45*am/np.abs(am).max()
    return fade(n*am,.06,.08)*.5
# S1 suspense drone + pencil
t=T(4.4);sw=(t/4.2).clip(0,1)
dr=sum(np.sin(2*np.pi*f*t+3*np.sin(2*np.pi*.3*t)*.2+i)/(1+i*.5) for i,f in enumerate([55,55.6,82.4,110.3,164.8]))
ri=np.sin(2*np.pi*np.cumsum(180*(4**sw))/sr)*sw**3*.25
add(fade(dr*.1*(.25+.75*sw)+ri*.35,.8,.12),0,1,0,.5)
for a,b,p0 in[(.85,1.1,.2),(2.02,.85,-.5),(2.92,1.25,.2)]:add(scratch(b),a,.55,p0,.15)
add(boom(2.2),4.2,1,0,.4);add(shimmer(),4.22,.4,0,.6);add(whoosh(.7,500,2600,.4),4.4,.45,.5)
add(bell(880,1.4,.5),5.2,.3,0,.5)
# S2
add(whoosh(1.2,250,900),9.9,.35)
for a,f,p in[(10.9,440,-.6),(11.2,554,-.2),(11.5,659,.6),(14.95,740,-.2)]:add(pop(f),a,.6,p)
add(click(),11.95,.5,-.2)
d=1.8;tt=T(d);u=tt/d;fall=np.sin(2*np.pi*np.cumsum(900*(.28**(u**1.4)))/sr)*(.35+.65*u)*.22;add(fade(fall,.08,.03),13,.7,-.2,.4)
add(whoosh(1.8,1800,350,.85),13,.3,-.2)
add(boom(.7,70),14.8,.6,-.2);add(click(1.4),14.8,.9,-.2);add(bell(1175,1.2),14.82,.35,-.2,.5);add(bell(784,1.6,.4),16.4,.35,0,.6)
# S3
add(bell(523,1.4),22.6,.45,-.5,.5);add(bell(659,1.4),23.3,.45,.4,.5);add(pop(880),24.4,.6,-.6);add(pop(880),24.9,.6,-.1)
add(whoosh(1.7,300,1700,.55),26.75,.9,-.1,.35);add(click(),28.4,.6)
d=1.3;tt=T(d);u=tt/d;add(fade(np.sin(2*np.pi*np.cumsum(220*2**(u*1.2))/sr)*u*.25,.1,.03),30.2,.7,0,.4);add(whoosh(1.3,400,2400,.9),30.2,.6)
add(click(2),31.5,1.1);add(boom(1.0,65),31.5,.7);[add(bell(f,2),31.52,.38,p,.6) for f,p in[(523,-.3),(659,0),(784,.3)]];add(shimmer(1.2),31.55,.35,0,.6)
# S4
add(whoosh(1.1,350,1300),37.2,.45);[add(bell(f,1.8),a,.55,p,.5) for a,f,p in[(38.8,523,-.5),(39.4,659,-.2),(40,784,.5)]]
for a,f in[(41,523),(41.9,659),(43,659),(43.8,784)]:add(whoosh(.8,600,2200,.7),a,.4);add(pop(f),a+.72,.6)
add(whoosh(1.3,300,2600,.92),48.6,.8);add(boom(2),49.9,1.05,0,.4);[add(bell(f,2.6),49.92,.36,p,.7) for f,p in[(392,-.4),(523,-.1),(659,.2),(1047,.4)]]
# S5
add(whoosh(1,1300,400),55.8,.4);add(pop(523),57.4,.6,-.4);add(pop(784),58,.6,.3);add(bell(622,1.5,.6),58.7,.4,0,.6)
add(whoosh(.5,700,1800),63.9,.3,.2);add(whoosh(.5,900,2200),64.4,.3,.5)
for n in range(36):
    add(pop(480+n*13),65+n*.06,.32,-.1+(n%9)*.09,.1);add(pop(560+n*13),68+n*.045+.72,.3,-.7+(n%6)*.06,.1)
add(whoosh(2.3,500,1500,.5),68,.45,0);add(bell(784,1.2),67.3,.4,.5);add(bell(784,1.2),70,.4,-.5);add(pop(880),70.4,.5)
[add(bell(f,2.2),71.2+i*.1,.5,(i-1.5)*.2,.6) for i,f in enumerate([523,659,784,1047])];add(shimmer(1.4),71.5,.45,0,.6);add(boom(.9,60),71.2,.5)
# S6
add(whoosh(1.2,300,1100),76.2,.45);d=1.2;tt=T(d);add(fade(np.sin(2*np.pi*(330*tt+165*tt**2))*.12,.2,.1),77.1,.7,0,.5)
add(click(2),78.6,1.1);tt=T(.32);add(fade(np.sign(np.sin(2*np.pi*100*tt))*bp(rng.normal(size=len(tt)),900,5000)*.6,.002,.1),78.62,.5)
[add(bell(f,3.2),78.82,.4,p,.8) for f,p in[(262,-.3),(392,0),(523,.2),(659,.4)]];add(shimmer(2),78.85,.5,0,.8)
add(boom(1.6),79.9,.8,0,.4);add(bell(1047,2.6),79.92,.4,0,.7);add(pop(659),80.6,.4)
ir=rng.normal(size=(int(1.8*sr),2))*np.exp(-T(1.8)*3.6)[:,None];ir=np.stack([bp(ir[:,i],250,6000) for i in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
out=mix+np.stack([fftconvolve(wet[:,i],ir[:,i])[:N] for i in(0,1)],1)*.8
out=np.tanh(out*.9);out*=.8/np.abs(out).max();out[-sr//2:]*=np.linspace(1,0,sr//2)[:,None]
wavfile.write(sys.argv[1],sr,(out*32767).astype(np.int16))
