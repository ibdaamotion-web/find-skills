import json,wave,numpy as np,scipy.signal as ss
SR=48000;PL=json.load(open('vo/plan.json'));D=PL['D'];N=int(SR*D)
w=wave.open('vo/vo.wav');x=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768
b,a=ss.butter(2,80/(SR/2),'high');x=ss.lfilter(b,a,x)
vo=np.zeros(N);act=np.zeros(N)
for c in PL['clips']:
  seg=x[int(c['a']*SR):int(c['b']*SR)].copy();f=int(.012*SR);seg[:f]*=np.linspace(0,1,f);seg[-f:]*=np.linspace(1,0,f)
  i=int(c['s']*SR);j=min(N,i+len(seg));vo[i:j]+=seg[:j-i]
# activity envelope from VO level
fr=int(.02*SR);rms=np.sqrt(np.convolve(vo**2,np.ones(fr)/fr,'same'));on=(rms>0.01).astype(float)
# hold 250ms, smooth attack 60ms release 350ms
hold=np.convolve(on,np.ones(int(.25*SR)),'same')>0
env=np.zeros(N);g=0.0;aA=1-np.exp(-1/(.06*SR));aR=1-np.exp(-1/(.35*SR))
h=hold.astype(float)
for k in range(0,N,48):
  tgt=h[k];g+= (aA if tgt>g else aR)*48*(tgt-g); g=min(1,max(0,g)); env[k:k+48]=g
mus=np.load('mus.npy');sfx=np.load('sfx.npy')
ref=np.max(np.abs(mus*0.9+sfx*0.8))
duck_m=10**(-12/20);duck_s=10**(-5/20)
gm=1-(1-duck_m)*env;gs=1-(1-duck_s)*env
bed=(mus*0.9*gm[:,None]+sfx*0.8*gs[:,None])/ref*0.5
v=vo/np.max(np.abs(vo))*0.9
mix=bed+v[:,None]
mix=np.tanh(mix*1.1)/1.1;mix/=np.max(np.abs(mix))*1.05
o=wave.open('mix_vo.wav','wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((mix*32767).astype('<i2').tobytes());o.close()
print('ok',D)
