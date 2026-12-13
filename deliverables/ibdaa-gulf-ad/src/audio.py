"""Build voice track (with greetings montage hook), RMS envelope, per-country quiet music, SFX, final mix."""
import numpy as np, subprocess, json, sys, os
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 44100; FPS = 30; TOTAL = 117.0
def load(p):
    raw = subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()
def save(p, x, ch=1):
    x = np.clip(x, -1, 1).astype(np.float32)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac',str(ch),'-ar',str(SR),'-i','-',p],input=x.tobytes(),check=True)
def fade(x, ms=12):
    n = min(int(SR*ms/1000), len(x)//2); r = np.linspace(0,1,n)
    x = x.copy(); x[:n]*=r; x[-n:]*=r[::-1]; return x
N = int(TOTAL*SR)
S = lambda t: int(round(t*SR))

# ---------- voice ----------
v = load(f'{W}/assets/voice.mp3')
voice = np.zeros(N, np.float32)
def put(buf, clip, t):
    i = S(t); buf[i:i+len(clip)] += clip[:max(0, len(buf)-i)]
put(voice, fade(v[:S(3.66)]), 0)
GREET = [(7.03,7.80,3.75),(20.55,21.42,4.50),(31.60,32.86,5.33),(44.87,45.55,6.57),(55.87,56.95,7.23),(65.80,66.78,8.28)]
for a,b,t in GREET: put(voice, fade(v[S(a):S(b)]), t)
put(voice, fade(v[S(6.95):]), 9.49)

# ---------- envelope for visuals ----------
hop = SR//FPS; nf = int(TOTAL*FPS)
env = np.array([np.sqrt(np.mean(voice[i*hop:(i+1)*hop]**2)+1e-12) for i in range(nf)])
env = env/ np.percentile(env, 98); env = np.clip(env,0,1)
sm = np.zeros_like(env); a=0
for i,e in enumerate(env): a = max(e, a*0.82); sm[i]=a
json.dump([round(float(x),3) for x in sm], open(f'{W}/src/env.json','w'))

# ---------- synth ----------
rng = np.random.default_rng(7)
def t_(d): return np.arange(int(d*SR))/SR
def pluck(f, d=1.2, bright=0.6):
    n = int(d*SR); p = max(2,int(SR/f)); buf = rng.uniform(-1,1,p)
    out = np.zeros(n); 
    for i in range(n):
        out[i] = buf[i%p]; buf[i%p] = bright*buf[i%p] + (1-bright)*0.5*(buf[i%p]+buf[(i+1)%p]) if False else 0.996*0.5*(buf[i%p]+buf[(i+1)%p])
    return out*np.exp(-t_(d)*2.2)
PL = {}
def pl(f, d=1.0):
    k=(round(f,1),d)
    if k not in PL: PL[k]=pluck(f,d)
    return PL[k]
def dum(d=0.5, f0=120, f1=55):
    t=t_(d); f=f1+(f0-f1)*np.exp(-t*18); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-t*7)
def tak(d=0.12):
    t=t_(d); n=rng.uniform(-1,1,len(t)); n=np.diff(n,prepend=0)
    return (0.6*n+0.5*np.sin(2*np.pi*420*t))*np.exp(-t*45)
def clap(d=0.25):
    t=t_(d); n=rng.uniform(-1,1,len(t)); n=n-np.convolve(n,np.ones(6)/6,'same')
    e=sum(np.exp(-np.maximum(t-o,0)*60)*(t>=o) for o in (0,0.011,0.023))
    return n*e*0.7
def hat(d=0.06):
    t=t_(d); n=np.diff(rng.uniform(-1,1,len(t)),prepend=0); return n*np.exp(-t*80)*0.5
def lp(x, a):
    y=np.zeros_like(x); s=0
    for i,xx in enumerate(x): s+=a*(xx-s); y[i]=s
    return y
def pad(freqs, d, att=1.0):
    t=t_(d); y=np.zeros(len(t))
    for f in freqs:
        for det in (-0.25,0,0.25):
            y += np.sin(2*np.pi*(f*(1+det/100))*t) + 0.3*np.sin(2*np.pi*2*f*(1+det/100)*t)
    env=np.minimum(1,t/att)*np.minimum(1,(d-t)/att)
    return y*env/ (len(freqs)*3)
def ney(f, d):
    t=t_(d); vib=1+0.006*np.sin(2*np.pi*5.2*t)
    y=np.sin(2*np.pi*np.cumsum(f*vib)/SR)+0.15*np.sin(2*np.pi*np.cumsum(2*f*vib)/SR)
    br=lp(rng.uniform(-1,1,len(t)),0.08)*0.25
    env=np.minimum(1,t/0.25)*np.minimum(1,(d-t)/0.3)
    return (y+br)*env
def boom(d=1.2):
    t=t_(d); return np.sin(2*np.pi*(45+40*np.exp(-t*10))*t)*np.exp(-t*3)
D4=293.66
def scale(steps):  # semitone offsets (quarter tones allowed) from D
    return [D4*2**(s/12) for s in steps]
BAYATI=scale([0,1.5,3,5,7,8,10,12]); HIJAZ=scale([0,1,4,5,7,8,10,12]); RAST=scale([-2,0,1.5,3,5,7,8.5,10])
SABA=scale([0,1.5,3,4,7,8,10,12]); KURD=scale([0,1,3,5,7,8,10,12]); MAJ=scale([0,2,4,5,7,9,11,12])

def section(t0, t1, bpm, scl, rhythm, mel_inst='pluck', drone=True, padc=None, mel_density=0.5, lvl=1.0, seed=1):
    r = np.random.default_rng(seed); d=t1-t0; buf=np.zeros(int(d*SR)+SR*2)
    step = 60/bpm/4; nsteps=int(d/step)
    for k in range(nsteps):
        t=k*step; s=k%16
        for inst,pat,g in rhythm:
            if pat[s]=='x': put(buf, {'dum':dum,'tak':tak,'clap':clap,'hat':hat,'boom':boom,'kick':lambda: dum(0.35,150,48)}[inst]()*g, t)
    # melody phrases
    idx=3
    for k in range(0,nsteps,2):
        if r.random()<mel_density and (k//16)%4!=3:
            idx=int(np.clip(idx+r.choice([-2,-1,-1,1,1,2,0]),0,len(scl)-1)); f=scl[idx]
            if mel_inst=='pluck': put(buf, pl(f, 0.9)*0.35, k*step)
            else: put(buf, ney(f, step*4)*0.22, k*step)
    if drone: put(buf, pad([scl[0]/2, scl[4]/2], d, 1.5)*0.18, 0)
    if padc: put(buf, pad(padc, d, 1.2)*0.22, 0)
    out=buf[:int(d*SR)]*lvl
    return out

X='x'; _='.'
def P(s): return s.replace(' ','')
music=np.zeros(N+SR*3)
def place(sec, t0, xf=0.4):
    n=int(xf*SR); sec=sec.copy(); r=np.linspace(0,1,n)
    sec[:n]*=r; sec[-n:]*=r[::-1]; put(music, sec, t0)
TR=[0,9.4,22.6,33.85,47.0,58.0,68.0,81.5,89.5,96.2,108.9,TOTAL]
# hook: heartbeat + drone + riser
hk=np.zeros(int(9.6*SR))
put(hk, pad([D4/4, D4/2*2**(7/12)], 9.6, 2)*0.25, 0)
for b in np.arange(0,3.6,0.75): put(hk, dum(0.4,90,45)*0.8, b); put(hk, dum(0.3,90,45)*0.5, b+0.22)
for a,b,t in GREET: put(hk, tak()*0.5, t); put(hk, dum(0.3,140,60)*0.6, t)
t=t_(1.4); rise=lp(rng.uniform(-1,1,len(t)),0.05)*np.linspace(0,1,len(t))**2*0.5; put(hk, rise, 8.1)
place(hk, 0)
secs=[
 (section(TR[1],TR[2]+.4,100,BAYATI,[('dum',P('x... .... x.x. ....'),.7),('clap',P('.... x... .... x.x.'),.5),('tak',P('..x. ..x. ..x. ...x'),.35)],seed=2)),
 (section(TR[2],TR[3]+.4,108,HIJAZ,[('kick',P('x... x... x... x...'),.7),('hat',P('..x. ..x. ..x. ..x.'),.5),('clap',P('.... x... .... x...'),.35)],padc=[D4,D4*1.26,D4*1.5],seed=3)),
 (section(TR[3],TR[4]+.4,92,HIJAZ,[('boom',P('x... .... x.x. ....'),.6),('tak',P('.... x... .... x...'),.35),('clap',P('.... .... .... x.x.'),.3)],seed=4)),
 (section(TR[4],TR[5]+.4,80,SABA,[('dum',P('x... .... .... x...'),.6),('clap',P('.... x... ..x. ....'),.4)],padc=[D4/2,D4*0.75],mel_density=0.35,seed=5)),
 (section(TR[5],TR[6]+.4,112,RAST,[('dum',P('x..x ..x. x... ..x.'),.6),('clap',P('..x. x... ..x. x...'),.45),('tak',P('.x.x .x.x .x.x .x.x'),.25)],seed=6)),
 (section(TR[6],TR[7]+.4,84,KURD,[('boom',P('x... .... .... ....'),.5),('tak',P('.... .... x... ..x.'),.3)],mel_inst='ney',mel_density=0.3,seed=7)),
 (section(TR[7],TR[8]+.4,70,HIJAZ,[('boom',P('x... .... .... ....'),.4)],padc=[D4/2,D4*2**(4/12)/2,D4*0.75,D4],mel_density=0.15,seed=8)),
 (section(TR[8],TR[9]+.4,110,MAJ,[('kick',P('x... .... x... ....'),.5),('hat',P('x.x. x.x. x.x. x.x.'),.35)],drone=False,padc=[D4*2**(-5/12),D4*2**(-1/12),D4*2**(2/12)],seed=9)),
 (section(TR[9],TR[10]+.4,120,MAJ,[('kick',P('x... x... x... x...'),.7),('clap',P('.... x... .... x...'),.5),('hat',P('..x. ..x. ..x. ..xx'),.4)],padc=[D4,D4*1.26,D4*1.5],mel_density=0.6,seed=10)),
]
for i,sc in enumerate(secs): place(sc, TR[i+1])
# outro: hit + pad tail
ot=np.zeros(int(8.2*SR)); put(ot, boom(2.0)*0.9, 0.0); put(ot, pad([D4/2,D4*1.26/2,D4*1.5/2,D4],8.2,0.6)*0.35,0)
for b in (2.6,3.2,3.8): put(ot, pl(D4*1.5,1.2)*0.3,b)
put(ot, boom(2.5)*0.8, 1.2+ (110.4-108.9)); place(ot, TR[10])
music=music[:N]
# ---------- SFX whooshes ----------
sfx=np.zeros(N)
def whoosh(d=0.7):
    t=t_(d); n=rng.uniform(-1,1,len(t)); 
    y=np.zeros_like(n); s=0
    for i,x in enumerate(n):
        a=0.02+0.25*np.sin(np.pi*t[i]/d)**2; s+=a*(x-s); y[i]=s
    return y*np.sin(np.pi*t/d)**2
WH=whoosh()
for tt in [9.25,22.4,33.65,46.8,57.8,67.8,81.3,89.3,96.0,101.0,104.7,108.7]: put(sfx, WH*0.9, tt-0.35)
for a,b,t in GREET: put(sfx, WH[:int(.35*SR)]*0.5, t-0.15)

# ---------- normalize & mix ----------
def rms(x): return np.sqrt(np.mean(x[np.abs(x)>1e-4]**2))
voice_n = voice/ (rms(voice)+1e-9) * 0.12
venv=np.repeat(sm, hop)[:N]; venv=np.pad(venv,(0,N-len(venv)))
duck = 1 - 0.45*np.clip(venv*1.5,0,1)
music_n = music/(rms(music)+1e-9) * 0.12 * 10**(-17/20) * duck   # ~24 dB under voice, extra ducking under speech
sfx_n = sfx/(np.max(np.abs(sfx))+1e-9) * 0.05
mix = voice_n + music_n + sfx_n
save(f'{W}/src/voice_track.wav', voice_n); save(f'{W}/src/music.wav', music_n); save(f'{W}/src/mix_raw.wav', mix)
print('ok', len(mix)/SR)
