"""Designed SFX track (stereo, reverb, sparse) from a video spec: python3 sfx.py v1 -> html/v1-sfx.wav
Sounds only where something meaningful moves: transitions, slams, stamps, counters, the end card."""
import json, sys, wave, pathlib, numpy as np
ROOT = pathlib.Path(__file__).resolve().parent.parent
SR = 48000
rng = np.random.default_rng(11)
def n(sec): return rng.standard_normal(int(SR * sec))
def biquad(x, f, q=0.7, kind="bp"):
    f = np.atleast_1d(np.asarray(f, float)); f = np.broadcast_to(f, x.shape) if f.size > 1 else np.full(x.shape, f[0])
    y = np.zeros_like(x); x1 = x2 = y1 = y2 = 0.0
    for i in range(len(x)):
        w = 2 * np.pi * min(f[i], SR * 0.45) / SR; a = np.sin(w) / (2 * q); c = np.cos(w)
        if kind == "bp": b0, b1, b2 = a, 0, -a
        elif kind == "lp": b0 = b2 = (1 - c) / 2; b1 = 1 - c
        else: b0 = b2 = (1 + c) / 2; b1 = -(1 + c)
        a0, a1, a2 = 1 + a, -2 * c, 1 - a
        v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0
        x2, x1, y2, y1 = x1, x[i], y1, v; y[i] = v
    return y
def env(L, att, dec):
    t = np.arange(L) / SR; return np.minimum(1, t / max(att, 1e-4)) * np.exp(-np.maximum(0, t - att) / dec)
def norm(x, p=1.0): return p * x / (np.abs(x).max() + 1e-9)
IR = None
def reverb(x, wet=0.25, size=1.1):
    global IR
    if IR is None:
        L = int(SR * size); t = np.arange(L) / SR
        IR = biquad(n(size), 5000, kind="lp") * np.exp(-t / (size / 5)); IR /= np.abs(IR).sum() ** 0.5 * 8
    N = len(x) + len(IR); y = np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(IR, N), N)
    out = np.pad(x, (0, len(IR))) * (1 - wet) + y * wet * 6
    return out
def stereo(x, pan=0.0):  # pan -1..1 constant or array
    pan = np.broadcast_to(np.asarray(pan, float), x.shape) if np.ndim(pan) else np.full(x.shape, pan)
    return np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1)

def whoosh(d=0.5, f0=300, f1=2600, dirn=1):
    L = int(SR * d); t = np.linspace(0, 1, L)
    sweep = f0 * (f1 / f0) ** (np.sin(np.pi * t / 2) ** 1.5)
    x = biquad(n(d), sweep, q=1.2) * np.sin(np.pi * t) ** 1.6
    x += 0.35 * biquad(n(d), 180, q=0.8) * np.sin(np.pi * t) ** 2
    return stereo(norm(reverb(x, 0.18))[:int(SR * (d + 0.4))], np.pad(dirn * (t * 1.6 - 0.8), (0, 0)).tolist() and 0)
def whoosh_pan(d, f0, f1, dirn, gain):
    L = int(SR * d); t = np.linspace(0, 1, L)
    sweep = f0 * (f1 / f0) ** (np.sin(np.pi * t / 2) ** 1.5)
    x = biquad(n(d), sweep, q=1.3) * np.sin(np.pi * t) ** 1.6 + 0.3 * biquad(n(d), 160, q=0.8) * np.sin(np.pi * t) ** 2
    x = norm(x); pan = dirn * (t * 1.4 - 0.7)
    s = stereo(x, pan); tail = stereo(norm(reverb(x, 1.0))[L:L + int(SR * 0.5)] * 0.25, dirn * 0.7)
    return gain * np.concatenate([s, tail])
def impact(gain=1.0):
    d = 1.4; L = int(SR * d); t = np.arange(L) / SR
    sub = np.sin(2 * np.pi * np.cumsum(38 + 70 * np.exp(-t * 14)) / SR) * env(L, 0.003, 0.35)
    crack = biquad(n(d), 1800, q=0.6) * env(L, 0.001, 0.035)
    body = biquad(n(d), 220, q=0.9) * env(L, 0.002, 0.12)
    x = norm(1.0 * sub + 0.55 * crack + 0.6 * body)
    return gain * stereo(norm(reverb(x, 0.3, 1.4))[:L], 0)
def thud(gain=0.6, pan=0.0):
    d = 0.5; L = int(SR * d); t = np.arange(L) / SR
    x = np.sin(2 * np.pi * np.cumsum(90 + 160 * np.exp(-t * 30)) / SR) * env(L, 0.002, 0.07)
    x += 0.5 * biquad(n(d), 900, q=1.0) * env(L, 0.001, 0.02)
    return gain * stereo(norm(reverb(x, 0.15))[:L], pan)
def pop(gain=0.3, pan=0.0, pitch=1.0):
    d = 0.12; L = int(SR * d); t = np.arange(L) / SR
    x = np.sin(2 * np.pi * np.cumsum(pitch * (1400 * np.exp(-t * 45) + 500)) / SR) * env(L, 0.001, 0.025)
    return gain * stereo(norm(x), pan)
def tick(gain=0.18):
    d = 0.05; L = int(SR * d)
    x = biquad(n(d), 3200, q=4) * env(L, 0.0005, 0.008)
    return gain * stereo(norm(x), 0.2)
def riser(d, gain=0.35):
    L = int(SR * d); t = np.linspace(0, 1, L)
    x = biquad(n(d), 300 * (12 ** t), q=2.5) * t ** 2
    return gain * stereo(norm(x), 0)
def chime(gain=0.35):
    d = 2.2; L = int(SR * d); t = np.arange(L) / SR
    x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, a, k in ((1046.5, 1, 2.2), (1568, .55, 2.8), (2093, .3, 3.5), (523.25, .4, 1.8)))
    return gain * stereo(norm(reverb(x * env(L, 0.004, 3), 0.35, 1.6))[:L], 0)

def beep(f=1000, d=0.11, gain=0.12, pan=0.0):
    L = int(SR * d); t = np.arange(L) / SR
    x = np.sin(2 * np.pi * f * t) * env(L, 0.003, d / 3)
    return gain * stereo(norm(reverb(x, 0.2, 0.6))[:L + int(SR * 0.15)], pan)
def dtmf(lo, hi, gain=0.22):
    d = 0.16; L = int(SR * d); t = np.arange(L) / SR
    x = (np.sin(2 * np.pi * lo * t) + np.sin(2 * np.pi * hi * t)) * np.minimum(1, np.minimum(t, d - t) / 0.006)
    return gain * stereo(norm(x), 0)
def glitch(gain=0.4):
    d = 0.32; L = int(SR * d); x = np.zeros(L); i = 0
    while i < L:
        seg = int(SR * rng.uniform(0.012, 0.04)); f = rng.choice([180, 440, 900, 2200])
        t = np.arange(seg) / SR; part = np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + biquad(rng.standard_normal(seg), f * 2, q=3) * 0.8
        part = np.round(part * 6) / 6  # bitcrush
        if rng.random() < 0.25: part *= 0
        x[i:i + seg] = part[:L - i]; i += seg
    x *= np.linspace(1, 0.3, L)
    return gain * stereo(norm(x), np.sin(np.linspace(0, 9, L)) * 0.6)
def buzz(gain=0.3):
    d = 0.3; L = int(SR * d); t = np.arange(L) / SR
    x = np.sign(np.sin(2 * np.pi * 140 * t)) * 0.6 + np.sign(np.sin(2 * np.pi * 147 * t)) * 0.4
    return gain * stereo(norm(biquad(x, 1200, kind="lp")) * env(L, 0.005, 0.12), 0)
def ding(gain=0.25):
    d = 0.9; L = int(SR * d); t = np.arange(L) / SR
    x = np.sin(2 * np.pi * 1318.5 * t) * np.exp(-t * 6) + 0.5 * np.sin(2 * np.pi * 1975.5 * t) * np.exp(-t * 8)
    return gain * stereo(norm(reverb(x, 0.25, 0.8))[:L], 0)
def scratch(gain=0.3, pan=0.0):
    d = 0.22; L = int(SR * d); t = np.linspace(0, 1, L)
    x = biquad(n(d), 1500 + 3000 * t, q=2) * np.sin(np.pi * t) ** 0.7
    return gain * stereo(norm(x), pan)
def slide(gain=0.35, d=0.4):  # card sliding up: airy swish + paper friction + soft landing
    L = int(SR * d); t = np.linspace(0, 1, L)
    x = biquad(n(d), 400 + 2400 * t, q=0.9) * np.sin(np.pi * t) ** 1.2 + 0.5 * biquad(n(d), 3500, q=1.5) * np.sin(np.pi * t) ** 3
    return gain * np.concatenate([stereo(norm(x), 0), thud(0.5)[:int(SR * 0.3)] * 0.6])
def click(gain=0.25, pan=0.0, f=2600):
    d = 0.06; L = int(SR * d)
    x = biquad(n(d), f, q=6) * env(L, 0.0005, 0.012) + 0.6 * np.sin(2 * np.pi * f / 3 * np.arange(L) / SR) * env(L, 0.001, 0.02)
    return gain * stereo(norm(x), pan)
def blipdown(gain=0.12, f=900):
    d = 0.07; L = int(SR * d); t = np.arange(L) / SR
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f * (1 - 2.5 * t)) / SR)) * env(L, 0.002, 0.03)
    return gain * stereo(biquad(x, 3000, kind="lp"), 0)
def marker(gain=0.25, d=0.45):
    L = int(SR * d); t = np.linspace(0, 1, L)
    x = biquad(n(d), 2600 + 600 * np.sin(t * 30), q=4) * (0.6 + 0.4 * np.sin(t * 60) ** 2) * np.sin(np.pi * t) ** 0.5
    return gain * stereo(norm(x), 0.2)
def pageflip(gain=0.4):
    d = 0.45; L = int(SR * d); t = np.linspace(0, 1, L)
    flut = 0.55 + 0.45 * np.sign(np.sin(2 * np.pi * (18 + 30 * t) * t * d))
    x = biquad(n(d), 1800 + 2500 * np.sin(np.pi * t), q=0.8) * flut * np.sin(np.pi * t) ** 1.5
    return gain * stereo(norm(reverb(x, 0.12, 0.5))[:L], np.linspace(0.6, -0.6, L))
def bloom(gain=0.35, d=0.55):
    L = int(SR * d); t = np.linspace(0, 1, L)
    x = biquad(n(d), 200 * (10 ** t), q=1.4) * np.sin(np.pi * t) ** 2
    x += 0.4 * np.sin(2 * np.pi * 523.25 * np.arange(L) / SR) * t ** 3 * np.exp(-(1 - t) * 0)
    return gain * stereo(norm(reverb(x, 0.35, 1.2))[:L + int(SR * 0.4)], 0)
def bell(gain=0.22, f=1568.0):
    d = 1.0; L = int(SR * d); t = np.arange(L) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 5) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 9)
    return gain * stereo(norm(reverb(x, 0.3, 1.0))[:L], 0.3)
def alarm(gain=0.22):
    d = 0.5; L = int(SR * d); t = np.arange(L) / SR
    f = np.where(t < 0.25, 960, 720); x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.minimum(1, np.minimum(t, d - t) / 0.01)
    return gain * stereo(norm(biquad(x, 2500, kind="lp")), 0)
def tone_glide(f0, f1, d, gain=0.1):
    L = int(SR * d); t = np.linspace(0, 1, L)
    x = np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * t) / SR) * np.sin(np.pi * t) ** 0.6
    x += 0.3 * np.sin(2 * np.pi * np.cumsum(2 * (f0 + (f1 - f0) * t)) / SR) * np.sin(np.pi * t)
    return gain * stereo(norm(x), -0.6)
def shimmer(gain=0.25, d=0.9):
    L = int(SR * d); t = np.arange(L) / SR; x = np.zeros(L)
    for k in range(14):
        i = int(rng.uniform(0, d * 0.6) * SR); f = rng.uniform(2500, 6000); m = L - i
        x[i:] += np.sin(2 * np.pi * f * t[:m]) * np.exp(-t[:m] * 18) * rng.uniform(0.3, 1)
    return gain * stereo(norm(reverb(x, 0.4, 0.9))[:L], 0)
def heartbeat(gain=0.6):
    d = 0.7; L = int(SR * d); t = np.arange(L) / SR; x = np.zeros(L)
    for off, a in ((0, 1.0), (0.2, 0.7)):
        i = int(off * SR); tt = t[:L - i]
        x[i:] += a * np.sin(2 * np.pi * np.cumsum(55 + 40 * np.exp(-tt * 25)) / SR) * env(L - i, 0.004, 0.09)
    return gain * stereo(norm(biquad(x, 400, kind="lp")), 0)
def softtick(gain=0.05):
    d = 0.04; L = int(SR * d)
    return gain * stereo(norm(biquad(n(d), 4200, q=6) * env(L, 0.0004, 0.006)), 0.5)
def gulp(gain=0.4):
    d = 0.35; L = int(SR * d); t = np.arange(L) / SR
    x = np.sin(2 * np.pi * np.cumsum(260 - 400 * t) / SR) * env(L, 0.01, 0.08) + 0.4 * biquad(n(d), 500, q=3) * env(L, 0.005, 0.05)
    return gain * stereo(norm(biquad(x, 900, kind="lp")), 0)
def zap(gain=0.4):
    d = 0.35; L = int(SR * d); t = np.arange(L) / SR
    x = np.sign(np.sin(2 * np.pi * 50 * t)) * (np.sin(2 * np.pi * 7 * t * 60) > 0) * 0.5 + biquad(n(d), 3000, q=2) * 0.6
    gate = np.repeat([1, 0, 1, 1, 0, 1, 0, 0, 1], L // 9 + 1)[:L]
    return gain * stereo(norm(x * gate * env(L, 0.002, 0.2)), 0)
def hum(d, gain=0.05):
    L = int(SR * d); t = np.arange(L) / SR
    x = np.sin(2 * np.pi * 100 * t) + 0.5 * np.sin(2 * np.pi * 200 * t) + 0.2 * biquad(n(d), 6000, q=4)
    return gain * stereo(norm(x) * np.minimum(1, np.minimum(t, d - t) / 0.2), 0)
def fizz(gain=0.18, d=1.4, pan=0.0):
    L = int(SR * d); t = np.arange(L) / SR; x = np.zeros(L)
    for k in range(60):
        i = int(rng.uniform(0, d * 0.8) * SR); m = min(L - i, int(SR * 0.03)); f = rng.uniform(3000, 8000)
        x[i:i + m] += np.sin(2 * np.pi * f * t[:m]) * np.exp(-t[:m] * 200) * rng.uniform(0.3, 1)
    return gain * stereo(norm(x), pan)
def water(d, gain=0.25):
    L = int(SR * d); t = np.arange(L) / SR
    x = biquad(n(d), 1800, q=0.5) * (0.7 + 0.3 * np.abs(biquad(n(d), 30, q=1)) * 6)
    return gain * stereo(norm(x) * np.minimum(1, np.minimum(t, d - t) / 0.15), 0.2)
def sizzle(d, gain=0.2):
    L = int(SR * d); t = np.arange(L) / SR
    crack = (rng.random(L) > 0.9985) * rng.uniform(0.5, 1, L)
    x = biquad(n(d), 5000, q=0.6) * 0.4 + biquad(crack, 2500, q=1.5) * 4
    return gain * stereo(norm(x) * np.minimum(1, np.minimum(t, d - t) / 0.2), -0.2)
def squish(gain=0.4, d=0.5):
    L = int(SR * d); t = np.linspace(0, 1, L)
    x = biquad(n(d), 300 + 500 * t, q=3) * np.sin(np.pi * t) ** 0.8 + 0.6 * np.sin(2 * np.pi * np.cumsum(120 - 60 * t) / SR) * np.sin(np.pi * t)
    return gain * stereo(norm(biquad(x, 1200, kind="lp")), 0)
def ring(d=0.7, gain=0.08):
    L = int(SR * d); t = np.arange(L) / SR
    return gain * stereo(np.sin(2 * np.pi * 6000 * t) * np.minimum(1, t / 0.05) * np.exp(-t * 2.5), 0.4)
def dive(gain=0.5):
    d = 0.7; L = int(SR * d); t = np.linspace(0, 1, L)
    x = biquad(n(d), 1500 * (0.08 ** t), q=1.2) * np.sin(np.pi * t) ** 1.2 + 0.5 * np.sin(2 * np.pi * np.cumsum(90 - 50 * t) / SR) * t
    return gain * stereo(norm(reverb(x, 0.3, 0.9))[:L + int(SR * 0.3)], 0)
def drain(gain=0.35, d=0.6):
    L = int(SR * d); t = np.linspace(0, 1, L)
    x = biquad(n(d), 900 * (0.25 ** t), q=4) * np.sin(np.pi * t) ** 0.7 + 0.5 * np.sin(2 * np.pi * np.cumsum(300 * (0.4 ** t)) / SR) * np.sin(np.pi * t)
    return gain * stereo(norm(reverb(x, 0.2, 0.6))[:L], -0.6)
def drip(gain=0.2, pan=-0.6):
    d = 0.2; L = int(SR * d); t = np.arange(L) / SR
    x = np.sin(2 * np.pi * np.cumsum(800 + 1400 * t / d) / SR) * env(L, 0.002, 0.04)
    return gain * stereo(norm(x), pan)
def ping(gain=0.25):
    d = 0.6; L = int(SR * d); t = np.arange(L) / SR
    x = np.sin(2 * np.pi * 1318.5 * t) * env(L, 0.003, 0.12) + np.concatenate([np.zeros(int(SR * 0.09)), (np.sin(2 * np.pi * 1760 * t) * env(L, 0.003, 0.15))[:L - int(SR * 0.09)]])
    return gain * stereo(norm(reverb(x, 0.2, 0.5))[:L], 0)
def slosh(gain=0.4):
    d = 0.55; L = int(SR * d); t = np.linspace(0, 1, L)
    x = biquad(n(d), 500 + 900 * np.sin(np.pi * t * 3) ** 2, q=2) * np.sin(np.pi * t) ** 1.2
    return gain * stereo(norm(reverb(x, 0.3, 0.7))[:L], np.linspace(-0.5, 0.5, L))
def flipsw(gain=0.35):
    d = 0.3; L = int(SR * d); t = np.linspace(0, 1, L)
    return gain * stereo(norm(biquad(n(d), 1200 + 3000 * t, q=1.5) * np.sin(np.pi * t) ** 2), 0)
def whistle(gain=0.3, d=0.42):  # referee pea whistle: ~2.9 kHz tone with fast trill
    L = int(SR * d); t = np.arange(L) / SR
    f = 2900 + 120 * np.sin(2 * np.pi * 38 * t)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.75 + 0.25 * np.sin(2 * np.pi * 38 * t)) + 0.15 * biquad(n(d), 2900, q=4)
    return gain * stereo(norm(reverb(x * env(L, 0.01, 0.12), 0.25, 0.8))[:L + int(SR * 0.2)], 0)
def scanhum(d=1.3, gain=0.12):  # scanner carriage: rising electronic whirr + steady hum
    L = int(SR * d); t = np.arange(L) / SR
    x = np.sin(2 * np.pi * np.cumsum(180 + 260 * t / d) / SR) + 0.3 * np.sin(2 * np.pi * np.cumsum(540 + 780 * t / d) / SR) + 0.25 * biquad(n(d), 4000 + 2000 * t / d, q=3)
    return gain * stereo(norm(x) * np.minimum(1, np.minimum(t, d - t) / 0.08), np.linspace(-0.7, 0.7, L))
def clank(gain=0.45, pan=0.0):  # metal sign landing
    d = 0.6; L = int(SR * d); t = np.arange(L) / SR
    x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, a, k in ((523, 1, 9), (1187, .6, 12), (1994, .4, 16), (3120, .25, 22)))
    x = x + 0.8 * biquad(n(d), 2500, q=1) * env(L, 0.0005, 0.01)
    return gain * stereo(norm(reverb(x, 0.2, 0.6))[:L], pan)
def clink(gain=0.25, pan=0.3):  # ice cube in a glass
    d = 0.5; L = int(SR * d); t = np.arange(L) / SR; x = np.zeros(L)
    for off, f in ((0, 3520), (0.07, 4186), (0.16, 3950)):
        i = int(off * SR); x[i:] += np.sin(2 * np.pi * f * t[:L - i]) * np.exp(-t[:L - i] * 28)
    return gain * stereo(norm(reverb(x, 0.25, 0.5))[:L], pan)
def crack(gain=0.6):  # bone snap: sharp broadband click + dry splinter
    d = 0.25; L = int(SR * d)
    x = biquad(n(d), 1800, q=0.8) * env(L, 0.0003, 0.012) + 0.5 * biquad(n(d), 4500, q=2) * env(L, 0.02, 0.03)
    return gain * stereo(norm(x), 0)
def shutter(gain=0.4):  # mechanical X-ray shutter clack
    d = 0.22; L = int(SR * d)
    x = biquad(n(d), 900, q=2) * env(L, 0.0005, 0.02)
    x[int(SR * 0.09):] += 0.7 * biquad(n(d), 1600, q=2)[:L - int(SR * 0.09)] * env(L - int(SR * 0.09), 0.0005, 0.015)
    return gain * stereo(norm(x), 0)
DT = {"1": (697, 1209), "2": (697, 1336), "3": (697, 1477), "4": (770, 1209), "5": (770, 1336), "6": (770, 1477), "7": (852, 1209), "8": (852, 1336), "9": (852, 1477), "0": (941, 1336)}
vid = sys.argv[1]
spec = json.load(open(ROOT / f"html/{vid}.json"))
out = np.zeros((int(SR * (spec["dur"] + 2)), 2))
def put(s, t):
    i = int(t * SR)
    if i < 0: s = s[-i:]; i = 0
    j = min(len(out), i + len(s)); out[i:j] += s[:j - i]
k = 0
for e in spec["layers"]:
    ty, t = e["type"], e.get("t0", 0)
    if t < 0.3 and ty not in ("bg", "heat", "sfx"): continue
    if ty == "bg" and t > 0.01 and e.get("punch"): put(whoosh_pan(0.35, 200, 2400, 0, 0.35), t - 0.25); put(impact(0.55), t)
    if ty == "bg" and t > 0.01:
        tr = e.get("tr")
        if tr == "whip": put(whoosh_pan(0.42, 350, 3200, e.get("dir", 1), 0.55), t - 0.2)
        elif tr == "zoom": put(whoosh_pan(0.5, 200, 1800, 0, 0.45), t - 0.3)
        elif tr == "wipe": put(whoosh_pan(0.38, 600, 5000, -1, 0.4), t - 0.15)
        elif tr == "liquid": put(slosh(0.45), t - 0.1)
        elif tr == "flip": put(flipsw(0.4), t - 0.1)
        elif tr == "dive": put(dive(0.5), t - 0.2)
        elif tr == "shift": put(whoosh_pan(0.3, 500, 3500, -1, 0.4), t - 0.12)
        elif tr == "vpush": put(whoosh_pan(0.4, 250, 2800, 1, 0.45), t - 0.2)
        elif tr == "pulse": put(heartbeat(0.55), t - 0.05); put(whoosh_pan(0.35, 150, 900, 0, 0.25), t - 0.25)
        elif tr == "push": put(whoosh_pan(0.42, 300, 2600, -1, 0.5), t - 0.2)
        elif tr == "split": put(whoosh_pan(0.4, 500, 4200, 0, 0.45), t - 0.18)
        elif tr == "blinds":
            for i in range(8): put(click(0.2, -0.7 + 0.2 * i, 1500 + 150 * i), t + i * 0.035)
            put(whoosh_pan(0.35, 300, 2500, -1, 0.3), t - 0.1)
        elif tr == "page": put(pageflip(0.42), t - 0.1)
        elif tr == "iris": put(bloom(0.35), t - 0.3)
        elif tr == "stack": put(slide(0.4), t - 0.12)
        elif tr == "scan": put(scanhum(0.36, 0.14), t)
        elif tr == "shutter": put(shutter(0.45), t + 0.12)
        elif tr == "glitch": put(glitch(0.38), t - 0.12)
    elif ty == "sticker":
        if e.get("slam"): put(impact(0.75), t)
        else: put(pop(0.22, 0.3 if k % 2 else -0.3, 1 + 0.08 * (k % 3)), t); k += 1
        if "يتشرّق" in e.get("text", ""): put(gulp(0.45), t + 0.05)
        if e.get("strike"): put(scratch(0.3, (k % 2) * 0.4 - 0.2), e["strike"])
    elif ty == "flash": pass
    elif ty == "title" and t > 0.3: put(slide(0.22, 0.2), t - 0.05)
    elif ty == "source" and t > 0.3: put(click(0.14, 0.5, 2600), t + 0.1)
    elif ty == "hook" and t >= 0.3:
        for w in e["words"]:
            if w != "/" and len(w) > 2 and w[2]: put(pop(0.16, 0, 1.2), w[1])
    elif ty == "xfoot":
        ta = e.get("ta", t)
        if ta > 0.2: put(scanhum(1.3, 0.12), ta)
        if e.get("tl", -1) > 0.3: put(zap(0.4), e["tl"])
        if e.get("ts", -1) > 0.3: put(heartbeat(0.45), e["ts"]); put(heartbeat(0.35), e["ts"] + 0.75)
        if e.get("tc", -1) > 0.3: put(crack(0.65), e["tc"]); put(impact(0.4), e["tc"])
        if e.get("heal"): put(ping(0.25), ta + 1.25)
    elif ty == "nosigns":
        for i, it in enumerate(e["items"]): put(whoosh_pan(0.3, 400, 2400, 1, 0.2), it["t"] - 0.05); put(clank(0.42, 0.4 if i % 2 == 0 else -0.4), it["t"] + 0.33)
    elif ty == "tiles":
        for it in e["items"]:
            if e["t0"] - 0.05 <= it["t"] < e["t1"]:
                put(flipsw(0.3), it["t"]); put(alarm(0.16) if e.get("red") else click(0.2), it["t"] + 0.25)
    elif ty == "segring":
        c0 = e.get("c0", t); cd = e.get("cdur", 1.5)
        put(clink(0.28, 0.3), t)
        for q in np.linspace(c0, c0 + cd, 21)[1:]: put(softtick(0.06), q)
        put(clink(0.3, -0.3), c0 + cd)
    elif ty == "mythfact":
        put(buzz(0.28), t); put(scratch(0.35), e["tf"] - 0.05); put(ding(0.28), e["tf"] + 0.25)
    elif ty == "sfx":
        if e["name"] == "ring": put(ring(e["d"], 0.08), t)
        if e["name"] == "water": put(water(e["d"], e.get("gain", 0.22)), t)
    elif ty == "tank" and t > 0.3:
        ks = e["keys"]
        for (a0, p0), (a1, p1) in zip(ks, ks[1:]):
            if p1 < p0 - 3: put(drain(0.35, max(0.35, a1 - a0)), a0)
            if p1 < 30 <= p0:
                for j in range(3): put(beep(1600, 0.07, 0.12), a1 + j * 0.16)
            if p1 > p0 + 15: put(chime(0.22), a1)
        for a0, a1 in e.get("drip", []):
            for q in np.arange(a0, a1, 0.21): put(drip(0.16, -0.6), q)
    elif ty == "notifs":
        for it in e["items"]: put(ping(0.28), it["t"])
    elif ty == "ear":
        if e["mode"] in ("push", "drum"): put(squish(0.45, 0.9 if e["mode"] == "push" else 0.6), e["ta"])
        if e["mode"] == "drum": put(impact(0.55), e["tb"]); put(ring(0.9, 0.07), e["tb"] + 0.05)
        if e["mode"] == "self":
            for q in np.arange(t + 0.3, e["t1"], 0.45): put(click(0.08, 0.3, 900), q)
        if e["mode"] == "ruler": put(ding(0.22), e["ta"] + 0.2)
    elif ty == "flick": put(zap(0.45), t)
    elif ty == "uvt" and t > 0.3: put(hum(e["t1"] - t, 0.05), t)
    elif ty == "germs":
        for o in e["origins"]:
            if o[2] > 0.3: put(fizz(0.2, 1.4, (o[0] - 540) / 600), o[2])
    elif ty == "sinks":
        for i, it in enumerate(e["items"]): put(beep(1200, 0.1, 0.16, -0.5 + 0.2 * i), it["t"])
        put(impact(0.5), e["tbig"])
    elif ty == "gauge":
        c0, cd = e.get("c0", t), e.get("cdur", 1.2); put(sizzle(e["t1"] - t, 0.2), t); put(riser(cd, 0.2), c0); put(ding(0.3), c0 + cd)
    elif ty == "kword": put(heartbeat(0.7), t); put(impact(0.35), t)
    elif ty == "ncount":
        q = t; f0, f1 = e.get("fast", [1e9, 1e9])
        while q < e["t1"]:
            put(softtick(0.07 if f0 <= q < f1 else 0.045), q); q += 0.25 if f0 <= q < f1 else 1.0
    elif ty == "phone":
        for it in e["items"]: put(dtmf(*DT[it["d"]]), it["t"])
    elif ty == "people":
        for i in range(e["n"]): put(pop(0.22, -0.5 + 0.33 * i, 1 + 0.1 * i), t + i * 0.12)
        put(alarm(0.18), e["tr_"]); put(thud(0.4), e["tr_"])
    elif ty == "flags":
        for it in e["items"]: put(alarm(0.2), it["t"]); put(thud(0.35), it["t"] + 0.25)
    elif ty == "thermo":
        ks = e["keys"]
        for (a0, p0), (a1, p1) in zip(ks, ks[1:]):
            if abs(p1 - p0) > 0.2: put(tone_glide(300 + (p0 - 36) * 120, 300 + (p1 - 36) * 120, a1 - a0, 0.09), a0)
    elif ty == "heat":
        for (a0, p0), (a1, p1) in zip(e["keys"], e["keys"][1:]):
            if p1 < 0 <= p0: put(shimmer(0.3), a0)
    elif ty == "element": put(impact(0.7), t); put(thud(0.4), t + 0.3)
    elif ty == "months":
        c0, cd = e.get("c0", t), e.get("cdur", 0.8); put(slide(0.22, 0.3), t)
        for q in np.arange(0, cd, cd / (e["upto"])): put(click(0.18, 0, 1800), c0 + q)
    elif ty == "dots":
        for i, it in enumerate(e["items"]):
            if it["t"] > 0.6: put(bell(0.2, [1046.5, 1174.7, 1318.5, 1568.0][i]), it["t"] + 0.05)
    elif ty == "health":
        ks = e["keys"]
        for (a0, p0), (a1, p1) in zip(ks, ks[1:]):
            for j in range(int(p0 // 10), int(p1 // 10), -1):
                put(blipdown(0.14, 500 + 60 * j), a0 + (a1 - a0) * (p0 - j * 10) / max(p0 - p1, 1))
        if ks[-1][1] == 0: put(impact(0.6), ks[-1][0])
    elif ty == "boxes":
        for i, it in enumerate(e["items"]): put(thud(0.45, -0.4 + 0.27 * i), it["t"] + 0.3)
        if e.get("tb"):
            for i in range(len(e["items"])): put(pop(0.25, -0.4 + 0.27 * i, 1.3), e["tb"] + i * 0.12)
            put(buzz(0.18), e["tb"])
    elif ty == "meter":
        c0, cd = e.get("c0", t), e.get("cdur", 1.0); put(riser(cd, 0.25), c0); put(thud(0.5), c0 + cd)
    elif ty == "pills":
        for i, it in enumerate(e["items"]): put(click(0.3, -0.5 + 0.14 * i, 2200 + 120 * i), it["t"] + 0.22)
        put(impact(0.45), e["tsum"])
    elif ty == "label":
        put(slide(0.25, 0.3), t)
        if e.get("th"): put(marker(0.22), e["th"])
    elif ty == "steps":
        for i, it in enumerate(e["items"]): put(beep(880 * (1.12 ** i), 0.14, 0.2), it["t"])
    elif ty == "dial":
        for it in e["items"]: put(dtmf(*DT[it["d"]]), it["t"])
    elif ty == "donut":
        c0, cd = e.get("c0", t), e.get("cdur", 1.2); put(riser(cd, 0.25), c0); put(ding(0.3), c0 + cd)
    elif ty == "stamp": put(thud(0.5, (e.get("x", 540) - 540) / 700), t + 0.16)
    elif ty == "outro":
        v, L, TT, SH, A, C, num = e["v"], e["t0"], e["th"], e["tb"], e["ta"], e["tc"], e["phone"]
        def typing(t0, f=None, dur=0.9):
            for j, ch in enumerate(num):
                q = t0 + dur * j / len(num)
                put(dtmf(*DT[ch]) * 0.5 if f == "dtmf" else click(0.11, 0.3 - 0.06 * j, 2300 + 45 * j), q)
        if v == 1:
            put(pop(0.3), L); put(chime(0.28), L + 0.1); put(slide(0.25), TT); put(pop(0.25, 0, 1.2), SH)
            put(whoosh_pan(0.3, 500, 3600, -1, 0.3), A - 0.08); put(whoosh_pan(0.3, 500, 3600, -1, 0.3), C - 0.08); typing(C + 0.3); put(ding(0.22), C + 1.25)
        elif v == 2:
            put(whoosh_pan(0.4, 2400, 300, 0, 0.3), L); put(thud(0.5), L + 0.52); put(slide(0.4, 0.5), TT - 0.1)
            put(pop(0.25, 0, 0.9), SH); put(marker(0.2), A + 0.2); typing(C + 0.25); put(bell(0.2, 1318.5), C + 1.2)
        elif v == 3:
            put(bloom(0.4), L - 0.1); put(shimmer(0.22), TT); put(pop(0.28, -0.2, 1.0), A); put(pop(0.28, 0.2, 1.15), C)
            for j in range(int((0.25 + 0.07 * len(num)) / 0.035)): put(tick(0.07), C + j * 0.035)
            put(ding(0.25), C + 0.25 + 0.07 * len(num)); put(whoosh_pan(0.35, 300, 2600, 0, 0.3), SH - 0.1)
        elif v == 4:
            put(whoosh_pan(0.6, 200, 2200, 0, 0.3), L - 0.25)
            for q, pan in ((L, 0.6), (TT, 0.5), (SH, 0.4), (A, 0.5), (C, 0.6)): put(slide(0.2, 0.3), q); put(click(0.12, pan, 1800), q + 0.25)
            typing(C + 0.3); put(ping(0.22), C + 1.25)
        elif v == 5:
            for k2 in range(3): put(flipsw(0.28), L + k2 * 0.25)
            for q in (TT, A, C, SH): put(flipsw(0.25), q)
            put(pageflip(0.25), TT); typing(C + 0.35); put(chime(0.25), C + 1.3)
        elif v == 6:
            put(slide(0.45, 0.6), L); put(pop(0.3), L + 0.4); put(pop(0.2, -0.4, 1.3), L + 0.8); put(pop(0.2, 0.4, 1.1), L + 0.9)
            typing(C, "dtmf", 1.1); put(beep(1400, 0.12, 0.14), C + 1.2); put(beep(1400, 0.12, 0.14), C + 1.42)
            put(whoosh_pan(0.35, 2400, 400, 0, 0.25), A); put(thud(0.45), A + 0.42); put(pop(0.25), SH)
        elif v == 7:
            put(impact(0.5), L + 0.42); put(thud(0.4), L + 0.45); put(marker(0.22, 0.6), TT); put(marker(0.2, 0.5), A)
            typing(C + 0.1); put(scanhum(0.6, 0.08), C + 0.4); put(beep(1800, 0.1, 0.16), C + 1.0); put(thud(0.45), SH + 0.28)
        elif v == 8:
            put(dive(0.45), L - 0.2); put(impact(0.45), L + 0.55)
            for q in (TT, SH, A, C): put(whoosh_pan(0.3, 800, 3000, 0, 0.18), q - 0.05)
            for j in range(int((0.25 + 0.07 * len(num)) / 0.04)): put(softtick(0.06), C + j * 0.04)
            put(shimmer(0.25), C + 0.25 + 0.07 * len(num))
        elif v == 9:
            for q, pan in ((L, 0), (A, -0.6), (C, 0.6), (SH, 0)):
                put(whoosh_pan(0.3, 400, 3000, pan, 0.3), q - 0.05); put(clank(0.32, pan), q + 0.38)
            put(pop(0.2), TT); typing(C + 0.3); put(ding(0.22), C + 1.25)
        elif v == 10:
            put(tone_glide(300, 1200, 1.0, 0.07), L); put(zap(0.25), L); put(ding(0.25), L + 1.0); put(shimmer(0.22), TT)
            put(whoosh_pan(0.3, 2000, 600, 1, 0.2), A)
            for z in (0.0, 0.08, 0.23, 0.38): put(zap(0.22), C + z)
            put(pop(0.25), SH)
    elif ty == "contact":
        for it in e["items"]:
            put(whoosh_pan(0.3, 500, 3600, -1, 0.3), it["t"] - 0.08); put(pop(0.25, 0, 1.15), it["t"] + 0.22)
            if it["icon"] == "phone":
                for j in range(len(it["text"])): put(click(0.12, 0.3 - 0.06 * j, 2400 + 40 * j), it["t"] + 0.3 + 0.9 * j / len(it["text"]))
                put(ding(0.22), it["t"] + 1.25)
    elif ty in ("card", "endlogo", "share"): put(pop(0.25), t)
    elif ty in ("list", "chips"):
        for i, it in enumerate(e["items"]): put(pop(0.25, 0, 1 + 0.12 * i), it["t"])
    elif ty == "counter":
        c0, cd = e.get("c0", t), e.get("cdur", 1.2); put(riser(cd), c0); put(impact(0.55), c0 + cd)
    elif ty == "timer":
        c0, cd = e.get("c0", t), e.get("cdur", 1.2)
        for q in np.arange(0, cd, 0.06): put(tick(), c0 + q)
        put(thud(0.45), c0 + cd)
    if ty == "endlogo": put(chime(0.3), t + 0.1)
if spec.get("theme") == "xray": put(whistle(0.3), 0.02)
if spec.get("theme") == "monitor":  # heart-monitor beeps only where the VO breathes: hook and the 5-minute section
    for e in spec["layers"]:
        if e["type"] in ("hook",) and e["t0"] >= 0:
            for q in np.arange(e["t0"] + 0.1, e["t1"], 0.82): put(beep(1000, 0.09, 0.07), q)
        if e["type"] == "timer":
            for q in np.arange(e["t0"], e["t1"], 0.5): put(beep(1000, 0.08, 0.06), q)
out = np.tanh(out * 1.1) * 0.9
with wave.open(str(ROOT / f"html/{vid}-sfx.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype(np.int16).tobytes())
print("sfx ok", round(len(out) / SR, 1))
