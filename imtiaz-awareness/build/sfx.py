"""Synth SFX track from a video spec: python3 sfx.py v1 -> html/v1-sfx.wav"""
import json, sys, wave, pathlib, numpy as np
ROOT = pathlib.Path(__file__).resolve().parent.parent
SR = 48000
rng = np.random.default_rng(7)
def env(n, a=0.005, r=None):
    t = np.arange(n) / SR; r = r or n / SR
    return np.minimum(1, t / a) * np.exp(-t / (r / 5))
def noise(n): return rng.standard_normal(n)
def lp(x, k):  # crude one-pole low-pass
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x): acc += k * (v - acc); y[i] = acc
    return y
def whoosh(d=0.35):
    n = int(SR * d); t = np.linspace(0, 1, n)
    x = lp(noise(n), 0.08) * np.sin(np.pi * t) ** 2
    return 0.5 * x / np.abs(x).max()
def pop():
    n = int(SR * 0.09); t = np.arange(n) / SR
    f = 900 * np.exp(-t * 30) + 300
    return 0.45 * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.09)
def stamp():
    n = int(SR * 0.25); t = np.arange(n) / SR
    thump = np.sin(2 * np.pi * (60 + 90 * np.exp(-t * 25)) * t) * env(n, 0.002, 0.25)
    click = lp(noise(n), 0.3) * env(n, 0.001, 0.04)
    return 0.8 * thump + 0.35 * click
def impact():
    n = int(SR * 0.8); t = np.arange(n) / SR
    boom = np.sin(2 * np.pi * (45 + 60 * np.exp(-t * 8)) * t) * env(n, 0.003, 0.8)
    return 0.9 * boom + 0.3 * lp(noise(n), 0.15) * env(n, 0.002, 0.3)
def tick():
    n = int(SR * 0.03); return 0.3 * np.sin(2 * np.pi * 2200 * np.arange(n) / SR) * env(n, 0.001, 0.03)
def ding():
    n = int(SR * 1.2); t = np.arange(n) / SR
    return 0.3 * (np.sin(2 * np.pi * 880 * t) + 0.5 * np.sin(2 * np.pi * 1320 * t)) * env(n, 0.003, 1.2)

vid = sys.argv[1]
spec = json.load(open(ROOT / f"html/{vid}.json"))
out = np.zeros(int(SR * (spec["dur"] + 1.5)))
def put(snd, t):
    i = int(t * SR)
    if 0 <= i < len(out): j = min(len(out), i + len(snd)); out[i:j] += snd[:j - i]
W, P, S, I = whoosh(), pop(), stamp(), impact()
for e in spec["layers"]:
    t, ty = e.get("t0", 0), e["type"]
    if t <= 0.01: continue
    if ty in ("bg", "solid"): put(W * 0.7, t - 0.15)
    elif ty in ("sticker", "card", "series", "share", "endlogo"): put(P, t)
    elif ty == "stamp": put(S, t)
    elif ty == "flash": put(I, t)
    elif ty in ("list", "chips"):
        for it in e["items"]: put(P, it["t"])
    elif ty in ("counter", "timer"):
        c0, cd = e.get("c0", t), e.get("cdur", 1.2)
        for k in np.arange(0, cd, 0.07): put(tick(), c0 + k)
        put(P, c0 + cd)
    if ty == "endlogo": put(ding(), t + 0.1)
out = np.clip(out * 0.9, -1, 1)
with wave.open(str(ROOT / f"html/{vid}-sfx.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype(np.int16).tobytes())
print("sfx ok", len(out) / SR)
