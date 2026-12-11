import wave, numpy as np, scipy.signal as ss
SR = 48000
rng = np.random.default_rng(11)

def rd(p):
    w = wave.open(p); n = w.getnchannels()
    x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float) / 32768
    return x.reshape(-1, n) if n > 1 else x

def tt(d): return np.arange(int(d * SR)) / SR
def bp(x, f1, f2, o=2): return ss.lfilter(*ss.butter(o, [f1/(SR/2), f2/(SR/2)], 'band'), x)
def lp(x, f, o=2): return ss.lfilter(*ss.butter(o, f/(SR/2)), x)
def hp(x, f, o=2): return ss.lfilter(*ss.butter(o, f/(SR/2), 'high'), x)

# small stereo reverb (convolution with decaying noise IR)
_ir = None
def reverb(x, wet=.25, dec=.9):
    global _ir
    if _ir is None:
        t = tt(dec); n = rng.standard_normal((len(t), 2)) * np.exp(-t / (dec / 5))[:, None]
        n[:, 0] = lp(n[:, 0], 6000); n[:, 1] = lp(n[:, 1], 6000); _ir = n / np.sqrt((n**2).sum(0))
    if x.ndim == 1: x = np.stack([x, x], 1)
    y = np.zeros((len(x) + len(_ir) - 1, 2))
    for c in range(2): y[:, c] = ss.fftconvolve(x[:, c], _ir[:, c])
    out = y * wet; out[:len(x)] += x * (1 - wet * .5); return out

def stereo(x, pan=0.0):
    return np.stack([x * min(1, 1 - pan), x * min(1, 1 + pan)], 1)

# ---------------- SFX library ----------------
def whoosh(d=.5, f1=300, f2=4000, g=.5, pan_from=-.6, pan_to=.6, peak=.6):
    n = int(d * SR); x = rng.standard_normal(n); out = np.zeros(n); blk = 256
    fc = np.geomspace(f1, f2, n)
    for i in range(0, n, blk):
        c = fc[i]; seg = x[max(0, i - 1024):i + blk]
        y = bp(seg, max(60, c * .6), min(20000, c * 1.6))[-len(x[i:i + blk]):]; out[i:i + blk] = y
    tn = np.linspace(0, 1, n); e = np.where(tn < peak, (tn / peak) ** 2, ((1 - tn) / (1 - peak)) ** 1.5)
    out = out * e / (np.max(np.abs(out)) + 1e-9) * g
    pan = np.linspace(pan_from, pan_to, n)
    return np.stack([out * np.clip(1 - pan, 0, 1), out * np.clip(1 + pan, 0, 1)], 1)

def pop(f=700, g=.4, d=.14):
    t = tt(d); fr = f * (1 + 1.2 * np.exp(-t * 55)); s = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / .035)
    c = hp(rng.standard_normal(len(t)), 3000) * np.exp(-t / .004) * .3
    return (s + c) * g

def bloop(g=.45):  # rising bubble: icon popping out
    t = tt(.28); fr = 320 + 900 * (t / .28) ** 1.4; s = np.sin(2 * np.pi * np.cumsum(fr) / SR)
    e = np.minimum(1, t / .015) * np.exp(-t / .12); return s * e * g

def click(g=.3):
    t = tt(.05); return (hp(rng.standard_normal(len(t)), 2000) * np.exp(-t / .004) + np.sin(2 * np.pi * 2400 * t) * np.exp(-t / .01) * .5) * g

def tick(f=1800, g=.22):
    t = tt(.05); return (np.sin(2 * np.pi * f * t) * np.exp(-t / .012) + hp(rng.standard_normal(len(t)), 5000) * np.exp(-t / .003) * .4) * g

def chime(f=1320, g=.2, d=1.2):
    t = tt(d); return sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t / (.45 / (i + 1))) / (i + 1) for i, r in enumerate([1, 2.0, 3.01, 4.2])) * g

def shimmer(g=.15, n=9, base=2000):
    o = np.zeros(int(1.1 * SR))
    for k in range(n):
        c = chime(base + k * 260 + rng.uniform(-40, 40), 1, .6); i = int(k * .035 * SR); o[i:i + len(c)] += c[:len(o) - i]
    return o * g / n * 3

def ring_sfx(g=.14):  # expanding ring: airy sweep + shimmer
    return whoosh(.45, 2500, 9000, g * 1.6, 0, 0, .25)[:, 0] + shimmer(g * .6, 5, 2600)[:int(.45 * SR)]

def thump(g=.5, f=70):
    t = tt(.35); fr = f + 50 * np.exp(-t * 30); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / .12) * g

def impact(g=.8):
    t = tt(1.6); fr = 38 + 80 * np.exp(-t * 14); sub = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / .55)
    body = lp(rng.standard_normal(len(t)), 2200) * np.exp(-t / .09) * .7
    crack = hp(rng.standard_normal(len(t)), 3500) * np.exp(-t / .02) * .5
    return (sub + body + crack) * g

def boom(g=.6):  # bass drop
    t = tt(1.4); fr = 90 * np.exp(-t * 2.2) + 32; return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.minimum(1, t / .01) * np.exp(-t / .6) * g

def revcym(d=.7, g=.3):
    t = tt(d); x = hp(rng.standard_normal(len(t)), 4000) * (t / d) ** 3; return x * g

def riser(d=2.0, g=.2):
    t = tt(d); n = rng.standard_normal(len(t)); out = np.zeros(len(t)); blk = 512
    fc = np.geomspace(300, 6000, len(t))
    for i in range(0, len(t), blk):
        out[i:i + blk] = bp(n[max(0, i - 1024):i + blk], fc[i] * .7, min(20000, fc[i] * 1.4))[-len(n[i:i + blk]):]
    tone = np.sin(2 * np.pi * np.cumsum(np.geomspace(110, 440, len(t))) / SR) * .25
    return (out / (np.max(np.abs(out)) + 1e-9) + tone) * (t / d) ** 2 * g

def popper(g=.5):  # confetti cannon
    t = tt(.9); burst = hp(rng.standard_normal(len(t)), 900) * np.exp(-t / .05)
    crackle = np.zeros(len(t))
    for k in range(40):
        i = int(rng.uniform(.03, .85) * SR); c = hp(rng.standard_normal(int(.008 * SR)), 4000) * rng.uniform(.1, .4)
        crackle[i:i + len(c)] += c[:len(t) - i]
    return (burst + crackle * np.exp(-t / .5)) * g

def stamp(g=.6):
    t = tt(.4); low = np.sin(2 * np.pi * np.cumsum(140 * np.exp(-t * 8) + 60) / SR) * np.exp(-t / .08)
    wood = bp(rng.standard_normal(len(t)), 600, 2500) * np.exp(-t / .03)
    return (low + wood * .8) * g

def typer(n, d, g=.08):
    o = np.zeros(int(d * SR) + 4000)
    for k in range(n):
        c = click(g * rng.uniform(.6, 1)); i = int(k * d / n * SR); o[i:i + len(c)] += c
    return o

# ---------------- placement helpers ----------------
def place(buf, sig, t, g=1.0, pan=0.0, rv=0.0):
    if sig.ndim == 1: sig = stereo(sig, pan)
    if rv > 0: sig = reverb(sig, rv)
    i = int(t * SR)
    if i >= len(buf) or i + len(sig) <= 0: return
    j = min(len(buf), i + len(sig)); buf[i:j] += sig[:j - i] * g

def counter_times(a, b, n):
    return [a + (1 - np.sqrt(1 - k / n)) * (b - a) for k in range(1, n + 1)]

# ================= BASE VIDEO SFX (edited 44.2s timeline) =================
base = rd('base.wav'); FX = np.zeros_like(base)
E = []
E += [(0.22, whoosh(.45, 400, 5000, .35), 1, .2)]
E += [(0.50, pop(520, .35), 1, .2), (1.00, pop(760, .22), 1, .15), (1.50, pop(820, .22), 1, .15), (2.00, pop(900, .22), 1, .15)]
E += [(2.40, revcym(.2, .25), 1, 0), (2.57, impact(.75), 1, .25), (2.57, whoosh(.3, 600, 6000, .25), 1, 0)]
E += [(3.32, whoosh(.35, 300, 3000, .35, .6, -.6), 1, .15), (3.55, pop(650, .3), 1, .2), (4.55, pop(800, .3), 1, .2)]
E += [(5.10, whoosh(.35, 800, 6000, .22), 1, .15), (5.50, bloop(.32), 1, .25), (5.62, ring_sfx(.12), 1, .3)]
E += [(7.50, pop(880, .25), 1, .2), (8.25, pop(720, .25), 1, .2)]
# experience badge counter 0 -> 10 (10.0 - 10.9)
for k, t in enumerate([10.02, 10.08, 10.14, 10.20, 10.28, 10.38, 10.48, 10.58, 10.70]):
    E += [(t, tick(1500 + k * 90, .2), 1, .1)]
E += [(10.88, pop(1000, .35), 1, .25), (10.9, chime(1568, .12), 1, .35)]
E += [(12.15, whoosh(.4, 300, 4000, .35), 1, .15), (12.55, whoosh(.5, 200, 2500, .3, .5, -.5), 1, .1), (13.05, thump(.35), 1, 0)]
E += [(13.50, pop(600, .4), 1, .25), (13.55, shimmer(.12), 1, .3), (14.90, pop(850, .22), 1, .15)]
icons_out = [16.80, 24.45, 30.45, 34.05]          # icons popping out of the phone
for t in icons_out:
    E += [(t - .25, whoosh(.3, 300, 3000, .3), 1, .1), (t, bloop(.45), 1, .25), (t + .25, ring_sfx(.14), 1, .35), (t + .45, click(.25), 1, .1)]
E += [(16.55, whoosh(.4, 300, 4000, .3, -.5, .5), 1, .15)]
E += [(18.50, pop(700, .3), 1, .2), (18.75, pop(820, .3), 1, .2), (19.0, pop(900, .2), 1, .2)]
icons_tray = [20.30, 28.95, 33.70, 37.45]         # icons dropping into the bottom tray
for t in icons_tray:
    E += [(t, whoosh(.3, 3000, 500, .25, 0, 0, .4), 1, .1), (t + .28, tick(2200, .25), 1, .2), (t + .3, thump(.18, 110), 1, 0)]
E += [(20.70, whoosh(.3, 600, 5000, .2), 1, .15), (22.25, pop(760, .25), 1, .2), (23.50, pop(860, .25), 1, .2)]
E += [(24.20, whoosh(.35, 300, 4000, .3, .5, -.5), 1, .15), (26.75, pop(700, .28), 1, .2), (28.05, chime(1760, .12), 1, .35), (28.05, pop(900, .2), 1, .2)]
E += [(29.55, whoosh(.35, 300, 4000, .3, -.5, .5), 1, .15), (31.25, pop(820, .22), 1, .2)]
E += [(33.30, whoosh(.35, 300, 4000, .3, .5, -.5), 1, .15), (34.50, whoosh(.3, 800, 6000, .2), 1, .15)]
for item in E:
    t, sig, g, rv = item
    place(FX, sig, t, g, rv=rv)

# end card (base 38.0+) — shifted later by the insert
END = [(38.0, whoosh(.45, 250, 3500, .35, 0, 0, .7), .15), (38.30, pop(620, .32), .2), (38.32, shimmer(.1), .3)]
for k, t in enumerate([38.55, 38.78, 39.0, 39.75, 40.0, 40.25, 40.5]):
    END += [(t, pop(700 + k * 70, .22), .2)]
END += [(40.55, chime(1320, .14), .35)]
FXend = np.zeros_like(base)
for t, sig, rv in END: place(FXend, sig, t, 1, rv=rv)

# ================= INSERT SEGMENT AUDIO (u = 0..10.15) =================
vo = rd('../emz/vo/vo.wav'); vo = hp(vo, 80)
U = 10.15; S = np.zeros((int(U * SR), 2))
mus = np.load('../emz/mus.npy'); bed = mus[int(30 * SR):int(30 * SR) + len(S)].copy(); bed /= np.max(np.abs(bed))
fade = np.ones(len(S)); k = int(.4 * SR); fade[:k] = np.linspace(0, 1, k); fade[-k:] = np.linspace(1, 0, k)
c1 = vo[int(23.75 * SR):int(26.895 * SR)].copy(); c2 = vo[int(18.915 * SR):int(23.75 * SR)].copy()
for c in (c1, c2):
    f = int(.012 * SR); c[:f] *= np.linspace(0, 1, f); c[-f:] *= np.linspace(1, 0, f)
v = np.zeros(len(S)); v[int(1.0 * SR):int(1.0 * SR) + len(c1)] += c1; v[int(4.75 * SR):int(4.75 * SR) + len(c2)] += c2
act = np.convolve((np.convolve(v**2, np.ones(960) / 960, 'same') > 1e-4).astype(float), np.ones(int(.3 * SR)), 'same') > 0
dk = 1 - (1 - 10**(-12 / 20)) * np.convolve(act.astype(float), np.ones(2400) / 2400, 'same')
ref = np.sqrt(np.mean(base[int(20 * SR):int(30 * SR)]**2)); vr = np.sqrt(np.mean(v[v != 0]**2)); v *= ref * 1.05 / vr
S += bed * .11 * (dk * fade)[:, None]; S += np.stack([v, v], 1)
X = np.zeros_like(S)
sx = [
 (0.00, whoosh(.5, 300, 5000, .4, -.7, .7), .15),
 (0.20, whoosh(.5, 200, 2500, .3, .3, -.3), .1), (0.72, thump(.3), 0),
 (0.30, pop(620, .3), .2), (0.45, pop(780, .3), .2), (0.60, whoosh(.35, 1500, 8000, .16, .5, -.5, .8), .1),
 (1.00, bloop(.5), .25), (1.42, thump(.22, 90), 0), (1.45, ring_sfx(.16), .35), (1.60, click(.28), .1),
 (3.85, whoosh(.3, 3000, 500, .25, 0, 0, .4), .1), (4.18, tick(2200, .25), .2),
 (4.00, revcym(.7, .32), 0), (4.30, whoosh(.5, 200, 3000, .45, 0, 0, .5), .2),
 (4.70, boom(.55), .2), (4.72, whoosh(.45, 200, 2000, .22, -.3, .3), .1),
 (4.90, whoosh(.45, 1200, 7000, .18, .6, -.6, .7), .1),
 (5.40, riser(1.98, .13), 0),
 (7.38, impact(.85), .3), (7.38, popper(.45), .25), (7.45, shimmer(.18), .45), (7.50, whoosh(.5, 3000, 9000, .15, 0, 0, .2), .3),
 (7.90, whoosh(.45, 250, 3500, .32, -.3, .3), .15), (8.30, shimmer(.14, 7, 2400), .4),
 (8.50, stamp(.55), .2), (8.52, chime(1568, .13), .35), (8.95, tick(2000, .14), .2), (9.40, tick(2100, .14), .2),
 (9.65, whoosh(.5, 300, 4000, .35, .6, -.6), .15),
]
for t, sig, rv in sx: place(X, sig, t, 1, rv=rv)
for k, t in enumerate(counter_times(1.85, 2.41, 14)):
    place(X, tick(1300 + k * 70, .2), t, 1, pan=(.25 if k % 2 else -.25))
place(X, pop(1100, .35), 2.41, 1, rv=.2); place(X, chime(1760, .1), 2.43, 1, rv=.35)
for k, t in enumerate(counter_times(5.4, 7.38, 30)):
    place(X, tick(900 + k * 45, .09 + k * .002), t, 1, pan=(.2 if k % 2 else -.2))
# duck segment SFX slightly under VO
S += X * (1 - (1 - 10**(-4 / 20)) * np.convolve(act.astype(float), np.ones(2400) / 2400, 'same'))[:, None]

# ================= ASSEMBLY =================
Ls = 10.0; A_end = 38.25; Bsrc = 38.25; Bt = 37.35 + Ls + .30; seg_t0 = 37.65; vshift = 47.35 - 37.95
tot = Bt + (len(base) / SR - Bsrc); out = np.zeros((int(tot * SR) + 10, 2))
# duck base SFX a bit under base speech (base contains VO+music: keep SFX modest)
FXg = .55
A = base[:int(A_end * SR)].copy() + FX[:int(A_end * SR)] * FXg
kk = int(.2 * SR); A[-kk:] *= np.linspace(1, 0, kk)[:, None]; out[:len(A)] += A
s0 = int(seg_t0 * SR); out[s0:s0 + len(S)] += S
Bp = base[int(Bsrc * SR):].copy(); kk = int(.06 * SR); Bp[:kk] *= np.linspace(0, 1, kk)[:, None]
i = int(Bt * SR); out[i:i + len(Bp)] += Bp[:len(out) - i]
# end-card SFX follow the video (shifted by vshift)
fe = FXend[int(37.9 * SR):]; i = int((37.9 + vshift) * SR); out[i:i + len(fe)] += fe[:len(out) - i] * FXg
out = np.tanh(out * 1.05) / 1.05
pk = np.max(np.abs(out)); out = out / pk * .97
w = wave.open('final2.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out * 32767).astype('<i2').tobytes()); w.close()
print('total', round(tot, 3))
