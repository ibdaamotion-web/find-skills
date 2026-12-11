import json,wave,numpy as np,scipy.signal as ss
exec(open('lib2.py').read())
D=68.0;N=int(D*SR)
def ring():
    t=tt(.9);x=(np.sin(2*np.pi*440*t)+np.sin(2*np.pi*480*t))*(np.sin(2*np.pi*20*t)>0)*np.minimum(1,np.exp(-(t-.75)*20).clip(0,1))
    return bp(x,300,3000)*.5
def rewind():
    w=whoosh(.6,400,5000,.5,.6,-.6,.4);return w[::-1].copy()
def swipe(): return whoosh(.25,800,6000,.4,.5,-.5,.5)
def scroll():
    o=np.zeros(int(1.2*SR))
    for k in range(10): c=click(.15);i=int(k*.12*SR);o[i:i+len(c)]+=c
    return o
def shutter():
    t=tt(.25);a=bp(rng.standard_normal(len(t)),1500,8000)*np.exp(-t/.015);b=np.roll(bp(rng.standard_normal(len(t)),1000,6000)*np.exp(-t/.02),int(.07*SR))
    return (a+b*.8)*.8
def msg():
    t=tt(.18);f=np.linspace(900,1500,len(t));return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.05)*.5
S={'whoosh':lambda:whoosh(.5,300,4000,.5),'whooshL':lambda:whoosh(.7,200,3000,.5,.3,-.8,.5),'whooshU':lambda:whoosh(.45,500,7000,.5,-.3,.3,.7),
 'whooshS':lambda:whoosh(.35,600,6000,.5,.6,-.2,.6),'slide':lambda:whoosh(1.0,150,1500,.4,-.4,.4,.5),'rewind':rewind,'swipe':swipe,'scroll':scroll,
 'pop':lambda:pop(700,.5),'bloop':lambda:bloop(.5),'click':lambda:click(.4),'tick':lambda:tick(1900,.5),'chime':lambda:chime(1320,.5),'ding':lambda:chime(1760,.5,.8),
 'shimmer':lambda:shimmer(.4),'ring':ring,'impact':lambda:impact(.8),'boom':lambda:boom(.7),'riser':lambda:riser(1.2,.4),'riserS':lambda:riser(1.6,.35),
 'popper':lambda:popper(.6),'stamp':lambda:stamp(.7),'thump':lambda:thump(.6),'type':lambda:typer(9,.8,.3),'shutter':shutter,'msg':msg}
fx=np.zeros((N,2))
for t,k,g in json.load(open('ev.json')):
    place(fx,S[k](),t,g*1.6,rv=.15 if k in('impact','stamp','shimmer','chime','ding','boom') else 0)
# VO placement (same plan as approved 68s version)
P=json.load(open('../emz/vo/plan.json'));w=wave.open('../emz/vo/vo.wav');x=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768
x=ss.lfilter(*ss.butter(2,80/(SR/2),'high'),x);vo=np.zeros(N)
for c in P['clips']:
    seg=x[int(c['a']*SR):int(c['b']*SR)].copy();f=int(.012*SR);seg[:f]*=np.linspace(0,1,f);seg[-f:]*=np.linspace(1,0,f)
    i=int(c['s']*SR);j=min(N,i+len(seg));vo[i:j]+=seg[:j-i]
fr=int(.02*SR);rms=np.sqrt(np.convolve(vo**2,np.ones(fr)/fr,'same'));h=(np.convolve((rms>0.01).astype(float),np.ones(int(.25*SR)),'same')>0).astype(float)
env=np.zeros(N);g=0.0;aA=1-np.exp(-1/(.06*SR));aR=1-np.exp(-1/(.35*SR))
for k in range(0,N,48):
    g+=(aA if h[k]>g else aR)*48*(h[k]-g);g=min(1,max(0,g));env[k:k+48]=g
mus=np.load('../emz/mus.npy')[:N]
mus=mus/np.max(np.abs(mus));fx=fx/np.max(np.abs(fx))
v=vo/np.max(np.abs(vo))
gm=1-(1-10**(-13/20))*env;gs=1-(1-10**(-5/20))*env
mix=mus*.32*gm[:,None]+fx*.62*gs[:,None]+v[:,None]*.95
mix=np.tanh(mix*1.05)/1.05;mix/=np.max(np.abs(mix))*1.05
o=wave.open('mix.wav','wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((mix*32767).astype('<i2').tobytes());o.close()
print('ok',mix.shape)
