# Code-generated SFX track + very soft music bed, synced to timeline.js. Output: out/sfx.wav, out/music.wav (48 kHz stereo)
import numpy as np, wave, sys
SR = 48000
DUR = 55.0
N = int(SR * DUR)
rng = np.random.default_rng(3)

def t_(d): return np.arange(int(SR * d)) / SR
def env(d, a=0.005, r=None, curve=4.0):
    n = int(SR * d); x = np.ones(n)
    na = max(1, int(SR * a)); x[:na] = np.linspace(0, 1, na)
    tail = np.linspace(1, 0, n - na) ** curve if r is None else None
    if tail is not None: x[na:] = tail
    return x
def lp(x, fc):  # one-pole lowpass
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s = (1 - a) * x[i] + a * s; y[i] = s
    return y
def lp_fast(x, fc, passes=2):
    from scipy.signal import butter, sosfilt
    sos = butter(passes * 2, fc, 'low', fs=SR, output='sos'); return sosfilt(sos, x)
def hp_fast(x, fc):
    from scipy.signal import butter, sosfilt
    sos = butter(4, fc, 'high', fs=SR, output='sos'); return sosfilt(sos, x)
def bp_sweep(noise, f0, f1):
    from scipy.signal import butter, sosfilt
    out = np.zeros_like(noise); seg = 1024
    for i in range(0, len(noise), seg):
        f = f0 + (f1 - f0) * (i / len(noise))
        sos = butter(2, [max(40, f * .7), min(SR / 2 - 100, f * 1.4)], 'band', fs=SR, output='sos')
        out[i:i + seg] = sosfilt(sos, noise[max(0, i - 2048):i + seg])[-len(noise[i:i + seg]):]
    return out

# ---- SFX recipes (mono) ----
def boom(d=1.6):
    t = t_(d); f = 34 + 90 * np.exp(-t * 9)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.6)
    click = hp_fast(rng.standard_normal(len(t)), 1500) * np.exp(-t * 60) * .5
    rumble = lp_fast(rng.standard_normal(len(t)), 180) * np.exp(-t * 2.2) * 1.4
    return np.tanh((body * 1.2 + click + rumble) * 1.6) * .9
def shatter(d=1.2):
    t = t_(d); x = np.zeros(len(t))
    for _ in range(70):
        st = int(rng.uniform(0, .5) ** 2 * SR); fr = rng.uniform(2500, 9000); ln = int(SR * rng.uniform(.03, .18))
        tt = np.arange(ln) / SR; g = np.sin(2 * np.pi * fr * tt) * np.exp(-tt * rng.uniform(25, 60)) * rng.uniform(.2, .6)
        x[st:st + ln] += g[:len(x) - st]
    x += hp_fast(rng.standard_normal(len(t)), 3000) * np.exp(-t * 7) * .35
    return x * .55
def whoosh(d=.55, up=True):
    n = rng.standard_normal(int(SR * d)); t = t_(d)
    y = bp_sweep(n, 300 if up else 3000, 3000 if up else 300)
    e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.6
    return y * e * 1.6
def hit(d=.5, f=70):
    t = t_(d); s = np.sin(2 * np.pi * (f + 60 * np.exp(-t * 30)) * t) * np.exp(-t * 9)
    return np.tanh(s * 2 + hp_fast(rng.standard_normal(len(t)), 2000) * np.exp(-t * 80) * .4) * .8
def pop(f=900, d=.14):
    t = t_(d); fr = f * (1 + 1.2 * np.exp(-t * 40))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 32) * .55
def tick(d=.05):
    t = t_(d); return hp_fast(rng.standard_normal(len(t)), 2500) * np.exp(-t * 140) * .6
def lockclick():
    a = tick(); b = np.zeros(int(SR * .09)); b[:len(a)] += a * .7
    c = np.concatenate([a, b]); return c + 0 * c
def ding(f=1318.5, d=1.4, bright=True):
    t = t_(d); x = sum(np.sin(2 * np.pi * f * m * t) * w * np.exp(-t * (3 + m)) for m, w in [(1, 1), (2, .35), (3, .15), (4.2, .08 if bright else 0)])
    return x * .32
def success():
    a = ding(987.8, 1.2); b = ding(1318.5, 1.4); out = np.zeros(len(b) + int(SR * .09)); out[:len(a)] += a; out[int(SR * .09):] += b
    return out
def shimmer(d=1.2):
    t = t_(d); x = np.zeros(len(t))
    for k in range(14):
        st = int(SR * k * .05); fr = 2000 + k * 260
        tt = t[:len(t) - st]; x[st:] += np.sin(2 * np.pi * fr * tt) * np.exp(-tt * 8) * .07
    return x
def riser(d=1.0):
    t = t_(d); n = rng.standard_normal(len(t)); y = bp_sweep(n, 400, 6000) * (t / d) ** 2 * 1.4
    tone = np.sin(2 * np.pi * np.cumsum(200 + 900 * (t / d) ** 2) / SR) * (t / d) ** 2 * .18
    return y + tone
def glitch(d=.55):
    t = t_(d); x = np.zeros(len(t)); seg = int(SR * .03)
    for i in range(0, len(t), seg):
        if rng.random() < .55:
            fr = rng.choice([180, 360, 720, 1440, 2880]); tt = np.arange(min(seg, len(t) - i)) / SR
            x[i:i + len(tt)] = np.sign(np.sin(2 * np.pi * fr * tt)) * .22 * rng.uniform(.4, 1)
    return lp_fast(x, 5000)
def buzz(d=.8):
    t = t_(d); x = np.sign(np.sin(2 * np.pi * 110 * t)) * .18 * (0.5 + .5 * np.sign(np.sin(2 * np.pi * 7 * t)))
    return lp_fast(x, 1800) * np.minimum(1, (d - t) * 8)
def scan(d=1.2):
    t = t_(d); tone = np.sin(2 * np.pi * np.cumsum(500 + 1500 * t / d) / SR) * .08
    n = bp_sweep(rng.standard_normal(len(t)), 1500, 5000) * .25
    return (tone + n) * np.sin(np.pi * t / d)
def thud(): return hit(.35, 55) * .6
def stamp():
    t = t_(.6); s = hit(.6, 48) * 1.1
    s += hp_fast(rng.standard_normal(len(t)), 800) * np.exp(-t * 45) * .5
    return s

EV = [
    (2.35, riser(.85), .55), (2.62, hit(.4, 90), .5),
    (3.18, boom(), 1.0), (3.18, shatter(), .9), (3.18, glitch(), .55),
    (4.12, whoosh(.3), .7), (4.2, hit(.5, 60), .8), (4.6, whoosh(.45), .45), (5.72, buzz(), .45),
    (7.25, whoosh(.45, False), .5), (8.35, whoosh(.6), .6), (8.9, hit(.4, 65), .5),
    (9.85, whoosh(.35), .4), (13.3, thud(), .6), (13.8, whoosh(.35), .4),
    (15.98, pop(700), .8), (17.06, pop(820), .8), (17.8, pop(950), .8),
    (18.62, lockclick(), .9), (19.32, lockclick(), .9), (20.08, lockclick(), .9),
    (21.4, success(), .7), (21.4, shimmer(), .8), (21.4, whoosh(.5), .35),
    (24.2, whoosh(.4), .5), (24.34, tick(), .9), (26.0, whoosh(.3), .35), (26.0, tick(), .9), (28.02, whoosh(.3), .35), (28.02, tick(), .9), (29.68, pop(1000), .7),
    (31.75, whoosh(.4), .6), (31.84, hit(.5, 70), .6), (31.95, thud(), .5), (32.15, thud(), .5), (32.35, thud(), .6),
    (32.6, scan(), .8), (33.86, tick(), .9), (34.34, stamp(), 1.0), (34.42, ding(1567.98, 1.6), .55),
    (37.0, pop(900), .7), (37.22, pop(1050), .7), (37.44, pop(1200), .7),
    (38.6, whoosh(.4), .5), (38.9, shimmer(1.0), .7),
    (40.34, pop(1100, .1), .8), (40.72, pop(1100, .1), .8), (41.1, pop(1100, .1), .8), (41.62, pop(1100, .1), .8),
    (42.3, whoosh(.45), .5), (42.74, ding(1174.66, 1.6), .6),
    (44.35, whoosh(.4), .5), (45.12, pop(800), .7), (45.62, success(), .6),
    (47.3, riser(1.0), .7), (48.3, boom(1.4), .75), (48.9, whoosh(.6, False), .3), (49.0, whoosh(.4), .4),
    (50.46, pop(850), .8), (52.05, hit(.5, 75), .8), (52.05, shimmer(), .6),
]
sfx = np.zeros(N)
for t0, x, g in EV:
    i = int(t0 * SR); x = x[:N - i]; sfx[i:i + len(x)] += x * g

# ---- music bed: soft minor pad + sub + slow pulse (A minor, 100 bpm) ----
t = np.arange(N) / SR
def note(m): return 440 * 2 ** ((m - 69) / 12)
prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]   # Am F C G
bar = 4 * 60 / 100 * 2   # 2 bars per chord = 4.8 s
pad = np.zeros(N); sub = np.zeros(N)
for k in range(int(DUR / bar) + 1):
    ch = prog[k % 4]; a = int(k * bar * SR); b = min(N, int((k + 1) * bar * SR) + int(SR * .6))
    if a >= N: break
    tt = np.arange(b - a) / SR; e = np.minimum(1, tt / .8) * np.minimum(1, (b - a) / SR - tt) ** .5
    for m in ch:
        for det in (-.07, .07):
            ph = 2 * np.pi * note(m) * (1 + det / 100) * tt
            pad[a:b] += (np.sin(ph) + .3 * np.sin(2 * ph) + .12 * np.sin(3 * ph)) * e * .06
    sub[a:b] += np.sin(2 * np.pi * note(ch[0] - 24) * tt) * e * .12
pulse = .55 + .45 * np.clip(np.sin(2 * np.pi * (100 / 60) * t), 0, 1) ** 3   # gentle quarter-note breathing
music = lp_fast(pad, 1800) * pulse + sub
# energy shape: lower under hook/explanation, lift a bit at proof and CTA, fade out
shape = np.interp(t, [0, 3, 4.2, 31.8, 32.5, 47, 48.3, 53.5, 55], [.5, .6, .8, .8, 1, 1, 1.15, 1.15, 0])
music *= shape

def save(fn, mono, width=.0):
    st = np.stack([mono, mono], 1)
    st = st / max(1e-9, np.abs(st).max()) * .89
    with wave.open(fn, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
save(sys.argv[1] + '/sfx.wav', sfx)
save(sys.argv[1] + '/music.wav', music)
print('ok')
