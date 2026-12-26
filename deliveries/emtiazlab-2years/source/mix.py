# original score + SFX, 120 BPM, synced to the picture. run: python3 mix.py
import numpy as np, wave
from lib2 import *
D=51.5; N=int(D*SR); M=np.zeros((N,2)); X=np.zeros((N,2)); PAD=np.zeros((N,2))
hz=lambda m:440*2**((m-69)/12)
def saw(f,t,n=12): return sum(np.sin(2*np.pi*f*k*t)/k for k in range(1,n+1) if f*k<9000)*.55
def pluck(m,d=.45,g=.2):
    t=tt(d); return (saw(hz(m),t,8)*np.exp(-t/.10)+np.sin(2*np.pi*hz(m)*t)*np.exp(-t/.22)*.6)*np.minimum(1,t/.004)*g
def bell(m,d=2.2,g=.22):
    t=tt(d); f=hz(m); return (np.sin(2*np.pi*f*t)*np.exp(-t/.8)+.45*np.sin(2*np.pi*f*2*t)*np.exp(-t/.4)+.22*np.sin(2*np.pi*f*5.4*t)*np.exp(-t/.09))*g
def kick(g=.75):
    t=tt(.32); return (np.sin(2*np.pi*np.cumsum(46+150*np.exp(-t*38))/SR)*np.exp(-t/.11)+hp(rng.standard_normal(len(t)),3000)*np.exp(-t/.004)*.15)*g
def clap(g=.3):
    t=tt(.24); n=bp(rng.standard_normal(len(t)),900,5200); e=sum(np.where(t>=d,np.exp(-np.maximum(t-d,0)/(.009 if d<.02 else .07)),0) for d in (0,.011,.022)); return n*e*g
def hat(g=.09,d=.035):
    t=tt(.12); return hp(rng.standard_normal(len(t)),7500)*np.exp(-t/d)*g
def bass(m,d,g=.21):
    t=tt(d); return np.tanh((np.sin(2*np.pi*hz(m)*t)+.35*saw(hz(m),t,5))*1.3)*np.minimum(1,t/.006)*np.minimum(1,(d-t)/.04)*g
def pad(ch,d,g=.05,cut=1800):
    t=tt(d); o=np.zeros((len(t),2))
    for m in ch:
        for c,dt in ((0,-.0035),(1,.0035)): o[:,c]+=lp(saw(hz(m)*(1+dt),t,10),cut)
    return o*(np.minimum(1,t/.12)*np.minimum(1,(d-t)/.15))[:,None]*g
# F major, uplifting: F C Dm Bb
CH=[(53,[65,69,72]),(48,[64,67,72]),(50,[65,69,74]),(46,[65,70,74])]
def groove(a,b,full=True,cut=1800):
    k=0;t=a
    while t<b-1e-6:
        r,ch=CH[k%4]; d=min(2,b-t); place(PAD,pad(ch,d,.05,cut),t)
        for e in range(int(d*4)):
            te=t+e*.25
            if full and e%2==1: place(PAD,bass(r-12+(12 if e%4==3 else 0),.22),te)
            place(M,pluck(ch[[0,1,2,1,2,0,1,2][e%8]]+12,g=.13 if full else .09),te,pan=.35*(-1)**e,rv=.22)
            if full:
                place(M,hat(.10 if e%2 else .05),te,pan=.2)
        if full:
            for q in range(int(d*2)):
                place(M,kick(),t+q*.5); KT.append(t+q*.5)
                if q%2: place(M,clap(),t+q*.5,rv=.12)
        t+=d;k+=1
KT=[]
# --- hook: heartbeat + drone, music-box "happy birthday" (public domain)
t=tt(6.2); dr=(np.sin(2*np.pi*hz(29)*t)+.5*np.sin(2*np.pi*hz(41)*t*1.003)+.25*np.sin(2*np.pi*hz(48)*t))*np.minimum(1,t/.05)*np.minimum(1,(6.2-t)/.3)*.16
place(M,dr,0)
def heart(t0,g=.8): place(X,thump(g,48),t0); place(X,thump(g*.65,42),t0+.17)
for q in (.02,.85,1.55): heart(q)
for m,q in [(72,2.55),(72,2.85),(74,3.05),(72,3.55),(77,4.05),(76,4.6)]: place(M,bell(m,g=.30),q,rv=.45)
place(M,riser(1.4,.22),4.6); place(M,revcym(.9,.3),5.1)
groove(6,10); groove(10,14); groove(14,17,cut=1400)
groove(17,19.4,False,1200); groove(20,22,False,1500)
for i in range(16): place(M,clap(.06+.012*i),20+i*.125)
place(M,riser(2.4,.26),17.1); place(M,riser(2.4,.26),20.1); groove(22.5,33.5); groove(34.5,37.5,True,1300)
groove(41.5,49.5)
# final cadence + music-box tag
place(PAD,pad([53,65,69,72,77],2,.06,2200),49.5); t=tt(1.8); place(M,np.sin(2*np.pi*hz(41)*t)*np.exp(-t/.5)*.4,49.5); place(M,kick(.9),49.5)
for m,q in [(82,47.5),(82,47.75),(81,48),(77,48.5),(79,49),(77,49.5)]: place(M,bell(m-0,g=.20),q,rv=.4)
# dark burn-out scene
t=tt(4); place(M,(np.sin(2*np.pi*hz(29)*t)+.5*np.sin(2*np.pi*hz(32)*t*1.002)+.4*np.sin(2*np.pi*hz(41)*t))*np.minimum(1,t/.05)*np.minimum(1,(4-t)/.2)*.17,37.5)
for i in range(16): place(X,tick(1500 if i%2 else 1900,.30+.012*i),37.5+i*.25,pan=.3*(-1)**i,rv=.2)
for q in (37.6,38.6,39.5,40.2,40.7,41.1): heart(q,.7)
place(M,riser(1.5,.24),40)
# sidechain pad/bass to kick
g=np.ones(N)
for k in KT:
    i=int(k*SR);n=min(int(.26*SR),N-i); g[i:i+n]=np.minimum(g[i:i+n],.35+.65*np.linspace(0,1,n)**1.3)
M+=PAD*g[:,None]
# topline hook
MEL=[(0,81),(.5,81),(.75,79),(1.25,77),(2,79),(2.75,76),(3.25,72),(4,77),(4.5,77),(4.75,79),(5.25,81),(6,82),(6.75,81),(7.25,79)]
for a,b in ((6.25,10),(10,17),(22.5,33.5),(41.5,47.4)):
    base=a if a!=6.25 else 6
    q=base
    while q<b:
        for d,m in MEL:
            if a<=q+d<b: place(M,pluck(m,.5,.17)+bell(m,.5,.09),q+d,rv=.3)
        q+=8
# --- SFX
def fire(g=.5):
    w=whoosh(.75,250,3800,g,-.2,.2,.18); t=tt(.75); cr=np.zeros(len(t))
    for _ in range(26): i=int(rng.uniform(.05,.7)*SR); c=hp(rng.standard_normal(200),2500)*np.exp(-np.arange(200)/30)*rng.uniform(.1,.4); cr[i:i+200]+=c[:len(cr)-i]
    return w+stereo(cr*g*.6)
place(X,whoosh(1.1,900,180,.22,0,0,.85),.9); place(X,whoosh(.3,3000,900,.3,.6,-.6),1.12)
for q,k in ((2,1),(4.5,.8)): place(X,fire(.75*k),q); place(X,impact(.55*k),q)
place(X,whoosh(.7,300,5000,.4),5.3); place(X,impact(1),6); place(X,boom(.6),6); place(X,popper(.7),6,pan=-.5); place(X,popper(.6),6.12,pan=.5); place(X,shimmer(.2),6.2); place(X,whoosh(.35,600,5000,.3,.7,-.2),6.7); place(X,stamp(.4),6.95)
for i in range(6): place(X,pop(700+i*90,.16),6.6+i*.11)
for c in (10,14,17,27.5,30.5,37.5,41.5,45.5): place(X,whoosh(.5,350,6500,.55,-.8,.8,.5),c-.25); place(X,thump(.4),c)
for i in range(24): place(X,tick(1200+i*35,.10),10.3+1.5*(i/24)**1.6)
place(X,chime(1396,.22),11.85); place(X,stamp(.35),11.2)
for q,f in ((10.75,600),(10.95,700)): place(X,pop(f,.35),q)
for i in range(3): place(X,bloop(.3),10.9+i*.62)
place(X,stamp(.6),14.15); place(X,whoosh(.3,600,5000,.3,.7,-.2),14.45); place(X,shimmer(.2),14.6)
place(X,thump(.8),17.35); place(X,stamp(.5),18.1)
for i in range(12): place(X,thump(.10+.02*i,110),18.25+i*.09)
place(X,impact(.7),19.32); place(X,popper(.6),19.35); place(X,shimmer(.28,14),19.4)
place(X,typer(1,.05),20)
t=tt(1.45); place(X,np.sin(2*np.pi*np.cumsum(np.geomspace(260,900,len(t)))/SR)*(.6+.4*np.sin(2*np.pi*14*t))*np.minimum(1,t/.1)*.12,20.3)
for i in range(15): place(X,tick(1000+i*60,.16),20.45+i*.084)
place(X,chime(1568,.28),21.68); place(X,whoosh(.65,150,2500,.6,0,0,.85),21.9)
place(X,impact(1.1),22.6); place(X,boom(.8),22.6); place(X,popper(.6),22.65); place(X,stamp(.4),23.0); place(X,whoosh(.35,600,5000,.3,-.7,.2),23.4)
place(X,shimmer(.18),24.4)
place(X,stamp(.4),28.05)
for i in range(4): place(X,click(.35),28.45+i*.18)
for i in range(3): place(X,pop(650+i*130,.3),28.5+i*.25)
place(X,stamp(.4),31.1)
for q in (31.2,31.95,32.7): heart(q,.55)
t=tt(.12); [place(X,np.sin(2*np.pi*980*t)*np.minimum(1,(.12-t)/.02)*.12,q) for q in (31.35,31.75,32.05)]
place(X,impact(1),33.55); place(X,boom(.5),33.55)
place(X,stamp(.35),35.0)
for i in range(30): place(X,tick(1500+(i%2)*200,.14),35.05+i*.034,pan=.4*(-1)**i)
place(X,whoosh(.3,1500,5000,.3),36.15); place(X,stamp(.75),36.5); place(X,chime(880,.2),36.5)
place(X,whoosh(.9,2500,250,.6,-.6,.6,.35),39.2); place(X,impact(.5),40.0)
place(X,impact(.8),41.55)
for i in range(3): place(X,whoosh(.3,600,5000,.25,.8,0),42.05+i*.35); place(X,pop(700+i*130,.35),42.3+i*.35)
place(X,stamp(.5),43.4); place(X,chime(1174,.2),43.45)
place(X,thump(.6),45.8); place(X,shimmer(.22),46.0); place(X,stamp(.5),46.25); place(X,impact(.5),46.95); place(X,popper(.35),46.95)
def save(p,b):
    b=np.tanh(b*.95)/np.tanh(.95) if False else b
    pk=np.abs(b).max(); b=b/pk*.93; f=tt(D)[:,None]; b=b*np.minimum(1,(D-f)/.7)
    w=wave.open(p,'wb'); w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((b*32767).astype('<i2').tobytes());w.close()
comp=lambda b:np.tanh(b*1.15)
save('mix.wav',comp(M*.75+X*.8)); save('mix_vo_bed.wav',comp(M*.30+X*.45))
