# voice-over + light SFX, no music (mix_vo.wav); optional near-silent bed (mix_vo_soft.wav)
import numpy as np, wave
from lib2 import *
D=49.0;N=int(D*SR);V=np.zeros(N);X=np.zeros((N,2));B=np.zeros((N,2))
vo=rd('vo48.wav'); vo=vo if vo.ndim==1 else vo[:,0]
CH=[(.20,1.60,.33),(1.90,2.62,2.06),(2.98,3.88,3.87),(4.04,6.38,4.95),(6.58,8.28,8.85),(8.48,10.10,10.92),(10.18,12.02,13.15),(12.35,14.72,15.45),(15.22,16.60,18.65),(16.60,17.74,20.52),(17.88,20.46,21.85),(20.46,22.16,24.95),(22.16,23.88,26.72),(24.06,24.78,28.80),(24.78,27.10,29.90),(27.22,29.42,32.50),(29.68,30.44,34.80),(30.57,31.82,35.60),(32.05,33.33,37.25),(33.59,35.34,38.75),(35.64,36.82,40.75),(36.92,38.98,43.00),(39.24,40.51,45.10),(40.75,42.08,46.45)]
f=int(.008*SR);end=0
for a,b,t in CH:
    assert t>=end-1e-6,(t,end); end=t+b-a
    s=vo[int(a*SR):int(b*SR)].copy(); s[:f]*=np.linspace(0,1,f); s[-f:]*=np.linspace(1,0,f); i=int(t*SR); V[i:i+len(s)]+=s[:N-i]
def P(sig,t,g=1,pan=0,rv=0): place(X,sig,t,g,pan,rv)
def heart(t,g=.55): P(thump(g,48),t);P(thump(g*.65,42),t+.17)
def fire(g):
    w=whoosh(.75,250,3800,g,-.2,.2,.18);cr=np.zeros(len(w))
    for _ in range(26): i=int(rng.uniform(.05,.7)*SR);c=hp(rng.standard_normal(200),2500)*np.exp(-np.arange(200)/30)*rng.uniform(.1,.4);cr[i:i+200]+=c[:len(cr)-i]
    return w+stereo(cr*g*.6)
wh=lambda t,g=.3,d=.35,p=.7:P(whoosh(d,600,5000,g,p,-p*.4),t)
for q in (.02,.85,1.5): heart(q,.7)
P(whoosh(.9,900,180,.2,0,0,.85),1.0);wh(1.12,.2,.3)
P(fire(.75),2.0);P(thump(.9),2.0);P(popper(.35),2.02);P(fire(.5),4.0);P(thump(.5),4.0)
P(whoosh(1.2,250,5000,.4,0,0,.95),5.45);P(impact(.75),6.6);P(popper(.5),6.62,pan=-.5);P(popper(.42),6.75,pan=.5);wh(7.05,.22);P(stamp(.25),7.3)
for c in (8.6,13,24.9,32.3,43): P(whoosh(.5,350,6500,.42,-.8,.8,.5),c-.25);P(thump(.3),c)
for c in (10.7,15.3,26.6,37.1,40.6): P(whoosh(.35,500,5500,.32,.6,-.6,.4),c-.13)
P(click(.5),8.75);P(click(.4),9.2);P(click(.4),9.6);P(stamp(.3),8.95)
for i in range(18): P(tick(1200+i*30,.08),8.85+1.2*(i/18)**1.6)
for i,q in enumerate((11.27,11.67,12.06)): P(pop(620+i*120,.25),q)
P(stamp(.4),13.25);wh(13.7,.22);P(popper(.3),13.15)
P(thump(.75),15.64)
for i in range(10): P(thump(.08+.022*i,110),16.2+i*.095)
for q in (16.25,16.55,16.82,17.02): P(stamp(.22),q)
P(whoosh(1.0,200,6000,.5,0,0,.95),16.2)
P(impact(1.25),17.2);P(thump(1.0,40),17.2);P(popper(.8),17.21,pan=-.6);P(popper(.8),17.24,pan=.6);P(popper(.5),17.42);P(whoosh(.7,5000,300,.55,-.8,.8,.15),17.24);P(stamp(.3),17.4)
t=tt(1.2);P(bp(rng.standard_normal(len(t)),300,900)*(.5+.5*np.sin(2*np.pi*11*t))*np.minimum(1,t/.1)*np.minimum(1,(1.2-t)/.1)*.35,18.75)
for i in range(12): P(bloop(.07),18.8+i*.095,pan=rng.uniform(-.4,.4))
P(whoosh(.55,150,2500,.45,0,0,.9),20.0);P(impact(.9),20.55);P(popper(.4),20.6);wh(21.2,.22);P(stamp(.3),20.95)
P(stamp(.3),25.15)
for i in range(4): P(click(.25),25.4+i*.1)
for i in range(3): P(pop(650+i*130,.2),25.5+i*.15)
P(stamp(.28),27.0);heart(27.2,.4);heart(27.9,.4)
P(impact(.65),28.75);P(stamp(.25),30.2)
for i in range(30): P(tick(1500+(i%2)*200,.09),30.26+i*.028,pan=.4*(-1)**i)
wh(31.15,.2,.25,.3);P(stamp(.5),31.45)
for i in range(9): P(tick(1500 if i%2 else 1900,.15),32.55+i*.25,pan=.3*(-1)**i)
P(whoosh(.8,2500,250,.5,-.6,.6,.35),34.1);P(whoosh(.45,1800,220,.4,.6,-.3,.3),34.8);heart(35.3,.5);heart(36.2,.55)
P(thump(.5),37.2);wh(38.2,.2);P(stamp(.35),38.35)
for q in (38.75,39.62): wh(q-.05,.2);P(pop(760,.26),q+.2)
wh(40.75,.22);wh(41.1,.22,.35,-.7)
P(thump(.4),43.2);P(stamp(.35),43.55);P(pop(800,.2),44.0);P(impact(.55),45.1);P(popper(.35),45.5);P(stamp(.35),46.5)
# duck SFX 6 dB under the voice
env=np.abs(V);k=int(.03*SR);env=np.convolve(env,np.ones(k)/k,'same');a=np.clip(env/.03,0,1);k=int(.12*SR);a=np.convolve(a,np.ones(k)/k,'same');duck=(1-.5*a)[:,None]
vr=np.sqrt((V[np.abs(V)>.01]**2).mean());V*=.16/vr
hz=lambda m:440*2**((m-69)/12)
for j in range(21):                                              # optional soft bed
    r,ch=[(53,[65,69,72]),(48,[64,67,72]),(50,[65,69,74]),(46,[65,70,74])][j%4];q=6.6+j*2
    d=2.3;t=tt(d);e=np.minimum(1,t/.4)*np.minimum(1,(d-t)/.4);place(B,sum(np.sin(2*np.pi*hz(m)*t) for m in ch+[r])*e*.05,q)
    for z in range(4): t=tt(.7);place(B,np.sin(2*np.pi*hz(ch[z%3]+12)*t)*np.exp(-t/.2)*np.minimum(1,t/.006)*.07,q+z*.5,rv=.35)
fe=np.minimum(1,(D-tt(D))/.5)[:,None]
def save(p,b):
    b=np.tanh(b*.9)*fe;b=b/np.abs(b).max()*.9;w=wave.open(p,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((b*32767).astype('<i2').tobytes());w.close()
base=stereo(V)+X*.42*duck
save('mix_vo.wav',base);save('mix_vo_soft.wav',base+B*.10)
r=lambda b:20*np.log10(np.sqrt((b**2).mean())+1e-9);print('voice',r(V),'sfx',r(X*.42*duck),'bed',r(B*.10),'end',end)
