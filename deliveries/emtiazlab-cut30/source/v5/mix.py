import numpy as np,wave,subprocess
from lib2 import *
from tm import *
N=int(D*SR);V=np.zeros(N);X=np.zeros((N,2));HK=np.zeros((N,2));vo=rd('vof.wav');f=int(.008*SR)
for (a,b,_),t in zip(CH,NV):
    s=vo[int(a/Q*SR):int(b/Q*SR)].copy();s[:f]*=np.linspace(0,1,f);s[-f:]*=np.linspace(1,0,f);i=int(t*SR);V[i:i+len(s)]+=s[:N-i]
def P(sig,t,g=1,pan=0,rv=0):place(X,sig,inv(t),g,pan,rv)
def A(sig,t,g=1,pan=0,rv=0):place(HK,sig,t,g,pan,rv)
def tear(d,g):                                              # fibres snapping
    n=int(d*SR);x=np.zeros(n)
    for q in np.sort(rng.uniform(0,.97,int(d*420))):
        i=int(q*n);m=min(n-i,int(rng.uniform(80,500)));x[i:i+m]+=rng.standard_normal(m)*np.exp(-np.arange(m)/(m/4))*rng.uniform(.15,1)
    return bp(x,900,9000)*np.minimum(1,np.arange(n)/(.03*SR))*g
def hum(d,f1,f2,g,a=.15):
    t=tt(d);fr=np.geomspace(f1,f2,len(t));p=2*np.pi*np.cumsum(fr)/SR;return (np.sin(p)+.5*np.sin(2*p)+.25*np.sin(3*p))*np.minimum(1,t/a)*np.minimum(1,(d-t)/a)*g

# hook: the clip's own engine through the same speed ramp, horn, hit, sudden silence, rip
subprocess.run('ffmpeg -v error -y -i ../h/h.mp4 -ac 1 -ar 48000 hk.wav',shell=True);e=rd('hk.wav');n=int(HIT*SR);x=np.arange(n)/SR
H=[(0,1.5),(.45,3.3),(.85,5.2),(1.15,6.1),(1.6,6.85),(1.83,7.42)];VT=[(0,0),(1.3,.3),(2.0,.55),(2.7,.87),(3.1,1.15),(3.7,1.6),(4.0,1.83)];xv=np.interp(x,*zip(*VT))
rt=1.0+.45*x/HIT;en=np.interp(.2*SR+3.6*SR-np.abs((np.cumsum(rt)%(7.2*SR))-3.6*SR),np.arange(len(e)),e)
G=np.minimum(1,(HIT-x)/.008)
dr=lambda s,k:np.tanh(s*k)/np.tanh(k)
A(stereo(dr(en*G*np.interp(x,[0,2.2,2.55,2.75,4],[1.5,1.6,1.7,.75,.7]),1.6))*.75,0)                                      # real engine
fq=np.interp(x,[0,1.05,1.15,2.1,2.2,2.6,2.9,4.0],[85,180,125,215,165,250,150,95]);ph=2*np.pi*np.cumsum(fq)/SR
A(stereo(lp(dr(sum(np.sin(ph*k+k)/k for k in(1,1.5,2,3,4,6)),2.2),2400)*G*np.interp(x,[0,2.5,2.7,4],[.22,.34,.12,.16])),0)      # revving layer
A(whoosh(.9,250,5000,.95,.1,1,.7),1.15)                                                  # truck passing on the right
t=tt(1.27);dp=1+.10*(t/1.27)**2;ph=2*np.pi*np.cumsum(dp)/SR;hn=sum(dr(np.sin(ph*q)+.4*np.sin(2*ph*q),2.5) for q in(233,294,349,466))/4
A(lp(hn,3800)*np.minimum(1,t/.02)*np.minimum(1,(1.27-t)/.01)*np.linspace(.35,1.0,len(t)),HIT-1.31,rv=.18);nb=int(.3*SR);A(lp(hn[:nb],3800)*np.minimum(1,t[:nb]/.02)*np.minimum(1,(.3-t[:nb])/.02)*.42,2.28,rv=.3)       # truck horn
t=tt(1.22);w=2*np.pi*np.cumsum(1750+350*np.sin(2*np.pi*7*t)+650*t/1.22)/SR
A((np.sin(w)*.5+np.sin(1.503*w)*.35+bp(rng.standard_normal(len(t)),1700,4200)*1.1)*np.minimum(1,t/.05)*np.minimum(1,(1.22-t)/.01)*(.30+.26*np.sin(2*np.pi*2.9*t-1)**2)*np.linspace(.8,1.25,len(t)),HIT-1.27,pan=-.15)  # tyres screeching
for q,g in((2.45,.8),(2.58,.5),(2.95,1.0),(3.07,.65),(3.36,1.2),(3.46,.8),(3.66,1.3)):A(thump(g,50),q)                    # heartbeat in the slow part
A(revcym(.85,.7),HIT-.9);A(riser(1.2,.45),HIT-1.25);A(whoosh(.9,150,7000,.9,0,0,.97),HIT-.95)
gate=np.ones(N);gate[int((HIT-.06)*SR):int(HIT*SR)]=0;k=int(.004*SR);gate=np.convolve(gate,np.ones(k)/k,'same');HK*=gate[:,None]     # breath of silence
def drop(d,f1,f2,g):
    t=tt(d);f_=f2+(f1-f2)*np.exp(-t/.07);return dr(np.sin(2*np.pi*np.cumsum(f_)/SR),2.6)*np.exp(-t/(d*.34))*g
def crack(d,g,lo=900):t=tt(d);return hp(rng.standard_normal(len(t)),lo)*np.exp(-t/(d*.16))*g
def metal(g):t=tt(.9);return sum(np.sin(2*np.pi*q*t+q)*np.exp(-t/z) for q,z in((183,.3),(411,.22),(677,.16),(1093,.12),(1741,.08),(2690,.05)))*g
A(drop(.9,190,38,1.15),HIT);A(crack(.35,.9),HIT);A(metal(.26),HIT,rv=.35);A(crack(.09,1.2,200),HIT)
A(drop(.8,240,44,1.35),HIT+.16);A(crack(.25,.8,400),HIT+.16);A(stamp(.9),HIT+.16);A(boom(.5),HIT+.16)       # "30%"
for q in range(26):A(crack(.03,rng.uniform(.1,.35),3500),HIT+.03+.35*rng.random()**1.6,pan=rng.uniform(-.8,.8))
for q,pn in((0,-.6),(.03,.6),(.012,0)):A(tear(.42,1.7),RIP-.07+q,pan=pn)
A(whoosh(.5,300,6500,1.0,-.9,.9,.35),RIP-.03);A(drop(.4,150,55,.6),RIP+.02)
P(thump(.7),1.0);P(whoosh(1.2,250,1800,.25,-.3,.3,.4),1.1);P(stamp(.55),2.28);P(impact(.5),2.3)
P(whoosh(1.0,300,5500,.5,.3,0,.9),2.9);P(impact(.8),4.12);P(tear(.12,.35),4.95);P(whoosh(.45,3500,500,.3,.4,-.4,.3),5.05)
P(stamp(.22),7.06);P(whoosh(.5,500,200,.4,0,0,.7),7.3);P(thump(1.0,60),7.72);P(stamp(.35),7.72)
P(hum(1.1,70,110,.10,.3),8.5);P(whoosh(1.4,200,3000,.4,-.4,.4,.8),8.55);P(shimmer(.10),9.2);P(stamp(.25),9.86)
P(whoosh(.3,2500,400,.35,0,0,.7),10.42);P(impact(1.15),10.68);P(thump(1,42),10.68)
P(whoosh(.7,250,5000,.5,0,.2,.75),11.55)
for q in(11.64,11.98,12.32):P(pop(560,.18),q)
P(whoosh(.75,500,6500,.65,-.9,.9,.7),12.72)
P(stamp(.3),14.06);P(whoosh(.4,400,3000,.4,.7,-.2,.8),16.12);P(thump(.45),16.46);P(whoosh(.35,2500,500,.25,0,.5,.3),16.5)
P(pop(620,.2),16.84);P(whoosh(.5,400,3500,.25,.8,-.8,.5),16.9);P(stamp(.14),17.42);P(thump(.35),17.44);P(chime(1320,.10),18.2)
P(whoosh(.7,2200,200,.45,0,0,.7),18.6)
P(hum(1.5,60,420,.16,.2),19.3);P(whoosh(1.4,300,4500,.3,-.5,.5,.9),19.3);P(stamp(.28),19.98);P(thump(.6),20.72)
for i in range(13):P(tick(1900 if i%2 else 1500,.24),20.75+i*.115,pan=.3*(-1)**i)
P(whoosh(.6,300,2500,.3,-.3,.4,.8),20.88);P(stamp(.45),21.35)
P(whoosh(.55,500,5500,.5,-.7,.7,.6),22.12);P(pop(700,.16),22.74)
P(whoosh(.45,300,2200,.25,.5,0,.7),23.7);P(stamp(.28),24.4);P(whoosh(.55,300,5000,.5,.4,0,.9),24.75);P(thump(.7),25.28)
for i in range(9):                                          # receipt printer
    n=int(.075*SR);t=np.arange(n)/SR;P(bp(rng.standard_normal(n),1200,5200)*(.6+.4*np.sign(np.sin(2*np.pi*95*t)))*.38,25.42+i*.095)
P(thump(.5),26.4);P(tear(.16,.6),26.42)
P(impact(.75),27.18);P(stamp(.5),27.2);P(stamp(.35),28.54);P(stamp(.45),29.38);P(thump(.4),29.9);P(chime(1320,.16),30.5,rv=.3)
env=np.abs(V);k=int(.03*SR);env=np.convolve(env,np.ones(k)/k,'same');a=np.clip(env/.03,0,1);k=int(.12*SR);a=np.convolve(a,np.ones(k)/k,'same');duck=(1-.5*a)[:,None]
V*=.16/np.sqrt((V[np.abs(V)>.01]**2).mean());b=stereo(V)+X*.45*duck+np.tanh(HK*1.15)*.42*(1-.45*(1-duck)/.5);b=np.tanh(b*.9)*np.minimum(1,(D-tt(D))/.5)[:,None];b=b/np.abs(b).max()*.9
w=wave.open('mix.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((b*32767).astype('<i2').tobytes());w.close()
r=lambda b:20*np.log10(np.sqrt((b**2).mean())+1e-9);print('voice',r(V),'sfx',r(X*.45*duck),"hook",r(HK*.42))
