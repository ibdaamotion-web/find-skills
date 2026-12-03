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
    y = np.fft.irfft(np.fft.rfft(x, len(x) + len(IR)) * np.fft.rfft(IR, len(x) + len(IR)))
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
    if t < 0.3 and ty != "bg": continue
    if ty == "bg" and t > 0.01:
        tr = e.get("tr")
        if tr == "whip": put(whoosh_pan(0.42, 350, 3200, e.get("dir", 1), 0.55), t - 0.2)
        elif tr == "zoom": put(whoosh_pan(0.5, 200, 1800, 0, 0.45), t - 0.3)
        elif tr == "wipe": put(whoosh_pan(0.38, 600, 5000, -1, 0.4), t - 0.15)
    elif ty == "sticker":
        if e.get("slam"): put(impact(0.75), t)
        else: put(pop(0.22, 0.3 if k % 2 else -0.3, 1 + 0.08 * (k % 3)), t); k += 1
    elif ty == "flash": pass
    elif ty == "stamp": put(thud(0.5, (e.get("x", 540) - 540) / 700), t + 0.16)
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
for e in spec["layers"]:
    if e["type"] == "sticker" and e.get("slam"): pass
out = np.tanh(out * 1.1) * 0.9
with wave.open(str(ROOT / f"html/{vid}-sfx.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype(np.int16).tobytes())
print("sfx ok", round(len(out) / SR, 1))
