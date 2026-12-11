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

