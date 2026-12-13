"""Soft, motion-synced sound design (no music): synthesize each cue in cues.json and mix under the voice."""
import numpy as np, json, subprocess, os
W = os.path.dirname(os.path.abspath(__file__)); SR = 48000; TOTAL = 117.0; N = int(TOTAL*SR)
rng = np.random.default_rng(3)
def tt(d): return np.arange(int(d*SR))/SR
def onepole(x, a):  # a can be array (time-varying lowpass coefficient 0..1)
    y = np.empty_like(x); s = 0.0; a = np.broadcast_to(a, x.shape)
    for i in range(len(x)): s += a[i]*(x[i]-s); y[i] = s
    return y
def lp(x, fc): return onepole(x, 1-np.exp(-2*np.pi*np.asarray(fc)/SR))
def bp(x, lo, hi): return lp(x, hi) - lp(lp(x, hi), lo)
def env_ad(d, a=.004, k=8.0): t = tt(d); return np.minimum(1, t/a)*np.exp(-t*k)
def norm(x): return x/(np.max(np.abs(x))+1e-9)
def whoosh(d=.55, lo=250, hi=1600):
    t = tt(d); n = rng.standard_normal(len(t)); u = t/d
    fc = lo + (hi-lo)*np.sin(np.pi*u)**1.5
    y = bp(n, fc*.35, fc); return norm(y*np.sin(np.pi*u)**2)
def whoom(d=.7):
    t = tt(d); u = t/d; f = 55+70*u; s = np.sin(2*np.pi*np.cumsum(f)/SR)
    n = lp(rng.standard_normal(len(t)), 300)
    return norm((s*.8+n*2)*np.sin(np.pi*u)**2)
def pop(f0=480, f1=820):
    d=.09; t=tt(d); f=f1+(f0-f1)*np.exp(-t*90); y=np.sin(2*np.pi*np.cumsum(f)/SR)*env_ad(d,.003,40)
    return norm(lp(y, 2500))
def tick():
    d=.05; t=tt(d); y=(np.sin(2*np.pi*1150*t)+.4*np.sin(2*np.pi*2300*t))*env_ad(d,.002,90); return norm(lp(y,3000))
def tap():
    d=.08; t=tt(d); y=np.sin(2*np.pi*(150+120*np.exp(-t*60))*t)*env_ad(d,.002,45)+.3*bp(rng.standard_normal(len(t)),600,2200)*env_ad(d,.001,160)
    return norm(y)
def thump():
    d=.32; t=tt(d); f=50+60*np.exp(-t*25); y=np.sin(2*np.pi*np.cumsum(f)/SR)*env_ad(d,.005,11); return norm(y)
def chime():
    d=1.1; t=tt(d); y=sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,a,k in ((1046.5,1,4),(1568,.5,5),(2093,.25,7)))
    return norm(y*np.minimum(1,t/.006))
def shimmer():
    y=np.zeros(int(1.6*SR))
    for i,f in enumerate((1046.5,1318.5,1568,2093)):
        d=1.2; t=tt(d); c=(np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*2*f*t))*np.exp(-t*4)*np.minimum(1,t/.008)
        o=int(i*.06*SR); y[o:o+len(c)]+=c*(1-i*.12)
    return norm(y)
def zip_(d=.38):
    t=tt(d); u=t/d; fc=700+2000*u; y=bp(rng.standard_normal(len(t)),fc*.5,fc)*np.sin(np.pi*u)**2; return norm(y)
def flip():
    y=np.zeros(int(.12*SR))
    for o in (0,.045):
        d=.05; t=tt(d); c=bp(rng.standard_normal(len(t)),900,3500)*env_ad(d,.001,110); i=int(o*SR); y[i:i+len(c)]+=c
    return norm(y)
def paper():
    d=.12; t=tt(d); y=bp(rng.standard_normal(len(t)),500,2600)*env_ad(d,.002,40)+.5*np.sin(2*np.pi*170*t)*env_ad(d,.002,50); return norm(y)
def scribble():
    d=.9; t=tt(d); n=bp(rng.standard_normal(len(t)),1800,4200)
    strokes=np.abs(np.sin(2*np.pi*7*t+2*np.sin(2*np.pi*1.3*t)))**3
    return norm(n*strokes*np.sin(np.pi*t/d)**.5)
BANK = {'whoosh': whoosh(), 'whooshBig': whoosh(.85, 180, 1300), 'swish': whoosh(.26, 600, 2600), 'whoom': whoom(), 'pop': pop(),
        'tick': tick(), 'tap': tap(), 'thump': thump(), 'chime': chime(), 'shimmer': shimmer(), 'zip': zip_(), 'flip': flip(),
        'paper': paper(), 'scribble': scribble()}
# perceived loudness trims: keep everything soft; low-energy sounds a bit higher
TRIM = {'whoosh': .55, 'whooshBig': .7, 'swish': .4, 'whoom': .6, 'pop': .45, 'tick': .3, 'tap': .5, 'thump': .8, 'chime': .28,
        'shimmer': .3, 'zip': .3, 'flip': .35, 'paper': .45, 'scribble': .22}
# whooshes start before their visual peak: center them on the cue
LEAD = {'whoosh': .2, 'whooshBig': .35, 'swish': .08, 'whoom': .25, 'zip': 0, 'scribble': 0}
sfx = np.zeros(N)
for t, typ, g in json.load(open(f'{W}/cues.json')):
    x = BANK[typ]*TRIM[typ]*g; i = int(max(0, t-LEAD.get(typ, 0))*SR)
    j = min(N, i+len(x)); sfx[i:j] += x[:j-i]
sfx = np.tanh(sfx*1.2)/1.2  # gentle soft-clip so stacked cues never spike
raw = subprocess.run(['ffmpeg','-v','error','-i',f'{W}/voice_track.wav','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
v = np.frombuffer(raw, np.float32).astype(np.float64); v = np.pad(v, (0, max(0, N-len(v))))[:N]
v = v/np.sqrt(np.mean(v[np.abs(v)>1e-4]**2))*.12
mix = v + sfx*.16
subprocess.run(['ffmpeg','-v','error','-y','-f','f64le','-ac','1','-ar',str(SR),'-i','-','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000','-c:a','pcm_s16le',f'{W}/../out/mix_sfx.wav'],input=np.clip(mix,-1,1).tobytes(),check=True)
print('ok')
