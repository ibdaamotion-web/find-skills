import numpy as np,wave
from lib2 import *
D=32.0;N=int(D*SR);V=np.zeros(N);X=np.zeros((N,2));vo=rd('vo48.wav');f=int(.008*SR);end=0
CH=[(.22,1.68,.50),(2.02,3.34,2.02),(3.6,4.62,3.88),(4.86,7.04,5.36),(7.28,9.17,8.48),(9.36,11.92,10.40),(12.0,14.02,13.24),(14.25,15.0,15.72),(15.31,16.13,16.48),(16.15,17.05,17.31),(17.28,18.49,19.30),(18.69,20.14,20.61),(20.42,21.75,22.52),(21.95,22.92,24.01),(23.2,24.85,25.42),(25.06,27.47,27.12),(27.8,28.42,29.88)]
for a,b,t in CH:
    assert t>=end-1e-6,(t,end);end=t+b-a;s=vo[int(a*SR):int(b*SR)].copy();s[:f]*=np.linspace(0,1,f);s[-f:]*=np.linspace(1,0,f);i=int(t*SR);V[i:i+len(s)]+=s[:N-i]
def P(sig,t,g=1,pan=0,rv=0):place(X,sig,t,g,pan,rv)
def tear(d,g):                                              # fibres snapping
    n=int(d*SR);x=np.zeros(n)
    for q in np.sort(rng.uniform(0,.97,int(d*420))):
        i=int(q*n);m=min(n-i,int(rng.uniform(80,500)));x[i:i+m]+=rng.standard_normal(m)*np.exp(-np.arange(m)/(m/4))*rng.uniform(.15,1)
    return bp(x,900,9000)*np.minimum(1,np.arange(n)/(.03*SR))*g
def hum(d,f1,f2,g,a=.15):
    t=tt(d);fr=np.geomspace(f1,f2,len(t));p=2*np.pi*np.cumsum(fr)/SR;return (np.sin(p)+.5*np.sin(2*p)+.25*np.sin(3*p))*np.minimum(1,t/a)*np.minimum(1,(d-t)/a)*g
P(tear(.62,.9),.42);P(thump(.7),1.0);P(whoosh(1.2,250,1800,.25,-.3,.3,.4),1.1);P(stamp(.55),2.28);P(impact(.5),2.3)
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
V*=.16/np.sqrt((V[np.abs(V)>.01]**2).mean());b=stereo(V)+X*.45*duck;b=np.tanh(b*.9)*np.minimum(1,(D-tt(D))/.5)[:,None];b=b/np.abs(b).max()*.9
w=wave.open('mix.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((b*32767).astype('<i2').tobytes());w.close()
r=lambda b:20*np.log10(np.sqrt((b**2).mean())+1e-9);print('voice',r(V),'sfx',r(X*.45*duck),end)
