#!/usr/bin/env python3
"""Procedural SFX + voice FX + mix for the Emtiaz reviews video (no music).
usage: python3 tools/sfx.py  (reads build/timeline.json, out/sfx.json, build/vo.wav; writes out/mix.wav)
Building blocks and base recipes come from the website promo (emtiaz-lab-promo/tools/sfx.py)."""
import json, subprocess, sys, os
import numpy as np
import scipy.signal as sg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
TL = json.load(open(f'{ROOT}/build/timeline.json'))
CUES = json.load(open(f'{ROOT}/out/sfx.json'))
DUR, PRE = TL['dur'], TL['pre']
N = int(round(DUR * SR))
rng = np.random.default_rng(7)

def decode(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()

# ---------- building blocks ----------
def tt(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def sos(kind, f, order=2):
    f = np.atleast_1d(f) / (SR / 2); f = np.clip(f, 1e-4, 0.999)
    return sg.butter(order, f if len(f) > 1 else f[0], btype=kind, output='sos')
def filt(x, kind, f, order=2): return sg.sosfilt(sos(kind, f, order), x, axis=0)
def sweep(f0, f1, d, curve='exp'):
    t = tt(d); u = t / d
    f = f0 * (f1 / f0) ** u if curve == 'exp' else f0 + (f1 - f0) * u
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def edec(d, tau): return np.exp(-tt(d) / tau)
def att(x, a):
    n = min(len(x), int(a * SR)); x = x.copy(); x[:n] *= np.linspace(0, 1, n) ** 2 if n else 1; return x
def fade_out(x, d):
    n = min(len(x), int(d * SR)); x = x.copy(); x[len(x) - n:] *= np.linspace(1, 0, n); return x
def pan(x, p=0.0):
    a = (p + 1) * np.pi / 4; return np.stack([x * np.cos(a), x * np.sin(a)], 1)
def norm(x, peak=1.0):
    m = np.max(np.abs(x)) + 1e-9; return x * (peak / m)
def tvbp(x, f0, f1, q=1.2, blocks=48):
    """time-varying band-pass (exp sweep f0->f1) by crossfaded blocks"""
    out = np.zeros_like(x); n = len(x); edges = np.linspace(0, n, blocks + 1).astype(int); w = np.hanning(2 * (edges[1] - edges[0]) + 2)
    for i in range(blocks):
        fc = f0 * (f1 / f0) ** ((i + 0.5) / blocks); lo, hi = fc / (1 + 1 / (2 * q)), fc * (1 + 1 / (2 * q))
        a, b = max(0, edges[i] - (edges[1] - edges[0]) // 2), min(n, edges[i + 1] + (edges[1] - edges[0]) // 2)
        seg = filt(x[a:b], 'bandpass', [lo, min(hi, SR * 0.45)])
        ww = np.hanning(b - a + 2)[1:-1]; out[a:b] += seg * ww
    return out
IR_CACHE = {}
def reverb(x, d=1.8, tone=6000, wet=0.35, pre=0.012, dry=None):
    key = (d, tone)
    if key not in IR_CACHE:
        n = int(d * SR); t = np.arange(n) / SR
        irs = []
        for s in (1, 2):
            r = np.random.default_rng(100 + s).standard_normal(n) * np.exp(-6.9 * t / d)
            r = filt(r, 'lowpass', tone); r[: int(pre * SR)] = 0; irs.append(r / np.sqrt(np.sum(r ** 2)))
        IR_CACHE[key] = np.stack(irs, 1)
    ir = IR_CACHE[key]
    if x.ndim == 1: x = pan(x)
    y = np.stack([sg.fftconvolve(x[:, 0], ir[:, 0]), sg.fftconvolve(x[:, 1], ir[:, 1])], 1)
    out = np.zeros_like(y); out[: len(x)] += x * ((1 - wet * 0.5) if dry is None else dry); out += y * wet
    return out

# ---------- sound recipes (mono unless noted) ----------
def s_beat(g=1.0, dub=True):
    d = 0.55; body = sweep(62, 34, d) * edec(d, 0.16); click = filt(noise(d), 'lowpass', 900) * edec(d, 0.006) * 0.5
    x = body + click
    if dub:
        k = int(0.21 * SR); x2 = np.zeros(len(x) + k); x2[: len(x)] += x; x2[k:] += x * 0.55; x = x2
    return np.tanh(x * 1.6) * 0.8 * g
def s_ting():
    d = 1.6; x = sum(np.sin(2 * np.pi * f * tt(d)) * edec(d, tau) * a for f, tau, a in [(2350, .9, 1), (3712, .6, .6), (5121, .45, .4), (6893, .3, .25)])
    return reverb(att(x, 0.002) * 0.32, 2.2, 8000, 0.4)
def s_swell(d=0.6):
    x = filt(noise(d), 'bandpass', [300, 5000]) * np.linspace(0, 1, int(d * SR)) ** 3
    return fade_out(x, 0.02) * 0.25
def s_drip():
    d = 0.35; x = sweep(520, 1650, d) * edec(d, 0.06); x[: int(0.05 * SR)] *= 1
    blip = sweep(1400, 2600, 0.03) * np.hanning(int(0.03 * SR)) * 0.4
    x[: len(blip)] += blip
    return reverb(att(x, 0.001) * 0.55, 1.2, 7000, 0.3)
def s_riser(d):
    d = max(0.4, d); u = np.linspace(0, 1, int(d * SR))
    nz = tvbp(noise(d), 250, 7000, 1.4) * u ** 2.2
    tone = sweep(90, 420, d) * 0.35 + sweep(180, 840, d) * 0.15
    trem = 1 + 0.35 * np.sin(2 * np.pi * np.cumsum(4 + 18 * u ** 2) / SR)
    x = (nz * 1.8 + tone * trem * u ** 1.6)
    x[-int(0.045 * SR):] = 0  # suck-out right before the hit
    return np.tanh(x * 1.2) * 0.4
def s_impact():
    d = 3.0
    sub = sweep(78, 26, d) * edec(d, 0.75); sub = np.tanh(sub * 2.2) * 0.9
    body = filt(noise(d), 'lowpass', 420) * edec(d, 0.28) * 1.2
    crack = filt(noise(d), 'bandpass', [900, 5200]) * edec(d, 0.05) * 1.1
    air = filt(noise(d), 'highpass', 4000) * edec(d, 0.5) * 0.18
    x = att(sub + body + crack + air, 0.0015)
    return reverb(x * 0.9, 3.0, 4500, 0.45)
def s_glass():
    d = 1.6; x = np.zeros(int(d * SR))
    crunch = filt(noise(0.18), 'highpass', 2500) * edec(0.18, 0.04) * 0.9; x[: len(crunch)] += crunch
    out = pan(x)
    for i in range(150):
        t0 = (rng.random() ** 2.2) * 1.3; n = int(0.14 * SR); tq = np.arange(n) / SR
        f = rng.uniform(2800, 9500); tk = sum(np.sin(2 * np.pi * f * m * tq) * np.exp(-tq / (rng.uniform(0.02, 0.08) / m)) for m in (1, 1.53, 2.41)) * rng.uniform(0.05, 0.22) * (1 - t0 / 1.5)
        a = int(t0 * SR); b = min(len(out), a + n); out[a:b] += pan(tk[: b - a], rng.uniform(-0.9, 0.9))
    return reverb(out * 0.8, 1.6, 9000, 0.35)
def s_swirl(d=2.2):
    u = np.linspace(0, 1, int(d * SR)); x = tvbp(noise(d), 500, 2600, 1.0) * np.sin(np.pi * u) ** 1.5
    lfo = np.cumsum(2.5 + 6 * u) / SR; am = 0.6 + 0.4 * np.sin(2 * np.pi * lfo)
    L = x * am * (0.5 + 0.5 * np.sin(2 * np.pi * lfo)); R = x * am * (0.5 - 0.5 * np.sin(2 * np.pi * lfo))
    return np.stack([L, R], 1) * 1.1
def s_assemble():
    d = 0.9; lead = filt(noise(0.25), 'bandpass', [800, 5000]) * np.linspace(0, 1, int(0.25 * SR)) ** 3 * 0.5
    metal = sum(np.sin(2 * np.pi * f * tt(d)) * edec(d, tau) * a for f, tau, a in [(310, .35, .5), (497, .25, .45), (830, .18, .35), (1252, .12, .3), (2110, .07, .2)])
    thud = sweep(110, 50, d) * edec(d, 0.1) * 0.9
    hit = att(metal + thud + filt(noise(d), 'bandpass', [1500, 6000]) * edec(d, 0.012) * 0.6, 0.001)
    x = np.zeros(len(lead) + len(hit)); x[: len(lead)] += lead; x[len(lead):] += hit
    return reverb(x * 0.75, 1.4, 6000, 0.3), len(lead) / SR
def s_boot():
    d = 0.9; x = sweep(240, 960, 0.35, 'lin'); x = np.concatenate([x * np.linspace(0.2, 1, len(x)), np.zeros(int((d - 0.35) * SR))])
    ch = (np.sin(2 * np.pi * 1320 * tt(d)) * 0.5 + np.sin(2 * np.pi * 1980 * tt(d)) * 0.25) * edec(d, 0.18)
    k = int(0.3 * SR); y = x * 0.5; y[k:] += ch[: len(y) - k]
    return reverb(y * 0.3, 1.2, 9000, 0.3)
def s_key():
    d = 0.05; x = filt(noise(d), 'bandpass', [1800, 6500]) * edec(d, 0.004) + np.sin(2 * np.pi * rng.uniform(1300, 1900) * tt(d)) * edec(d, 0.006) * 0.4
    return x * rng.uniform(0.7, 1.0) * 0.22
def s_slam(g=1.0):
    d = 0.9; thud = sweep(110, 42, d) * edec(d, 0.16); snap = filt(noise(d), 'bandpass', [1000, 6000]) * edec(d, 0.025) * 0.8
    sub = np.sin(2 * np.pi * 48 * tt(d)) * edec(d, 0.25) * 0.5
    return reverb(np.tanh(att(thud + snap + sub, 0.001) * 1.5) * 0.7 * g, 1.3, 5000, 0.25)
def s_enter():
    d = 0.2; x = np.zeros(int(d * SR)); a = np.sin(2 * np.pi * 1200 * tt(0.045)) * np.hanning(int(0.045 * SR)); b = np.sin(2 * np.pi * 1800 * tt(0.06)) * np.hanning(int(0.06 * SR))
    x[: len(a)] += a; k = int(0.06 * SR); x[k:k + len(b)] += b
    return x * 0.25
def s_swipe(d, g=1.0):
    d = float(np.clip(d, 0.22, 1.2)); u = np.linspace(0, 1, int(d * SR))
    x = tvbp(noise(d), 700, 2800, 1.1, 24) * np.sin(np.pi * u ** 0.7) ** 2
    return x * 0.22 * g
def s_tap(g=1.0):
    d = 0.08; x = filt(noise(d), 'bandpass', [2000, 7000]) * edec(d, 0.003) + np.sin(2 * np.pi * 2100 * tt(d)) * edec(d, 0.01) * 0.5
    return x * 0.35 * g
def s_pop(hero=False):
    d = 0.5; w = filt(noise(0.16), 'bandpass', [900, 4500]) * np.linspace(0, 1, int(0.16 * SR)) ** 2 * 0.5
    bl = sweep(260, 760 if hero else 680, 0.12) * edec(0.12, 0.045)
    x = np.zeros(int(d * SR)); x[: len(w)] += w; k = len(w) - int(0.01 * SR); x[k:k + len(bl)] += bl * 0.9
    if hero:
        sp = sum(np.sin(2 * np.pi * f * tt(0.5)) * edec(0.5, 0.12) * a for f, a in [(2637, .25), (3951, .18), (5274, .12)])
        x[k:k + len(sp)] += sp[: len(x) - k]
        return reverb(x * 0.5, 1.4, 9000, 0.35)
    return reverb(x * 0.36, 0.9, 8000, 0.2)
def s_suck(g=1.0):
    d = 0.38; u = np.linspace(0, 1, int(d * SR)); x = tvbp(noise(d), 3000, 900, 1.2, 16) * u ** 2.5
    return fade_out(x, 0.01) * 0.3 * g
def s_chip():
    d = 0.15; return (sweep(480, 1150, d) * edec(d, 0.035)) * 0.26
def s_bounce(g=1.0):
    d = 0.16; f = 160 * (1 + 0.08 * np.sin(2 * np.pi * 22 * tt(d))); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * edec(d, 0.05)
    return x * 0.3 * g
def s_tick(g=1.0):
    d = 0.06; x = np.sin(2 * np.pi * 2600 * tt(d)) * edec(d, 0.008) + filt(noise(d), 'highpass', 3000) * edec(d, 0.002) * 0.4
    return x * 0.3 * g
def s_hit(g=1.0): return s_slam(0.55 * g)
def s_count(i):
    d = 0.06; f = 1500 + 90 * i; return np.sin(2 * np.pi * f * tt(d)) * edec(d, 0.012) * 0.16
def s_pin():
    d = 0.35; x = sweep(980, 420, 0.13) * edec(0.13, 0.05); y = np.zeros(int(d * SR)); y[: len(x)] += x
    k = int(0.11 * SR); th = sweep(120, 60, 0.2) * edec(0.2, 0.05); y[k:k + len(th)] += th * 0.7
    return reverb(y * 0.35, 0.9, 6000, 0.2)
def s_shimmer():
    d = 1.2; out = pan(filt(noise(d), 'highpass', 6000) * np.sin(np.pi * np.linspace(0, 1, int(d * SR))) * 0.05)
    for i in range(46):
        t0 = rng.uniform(0, 0.95); n = int(0.18 * SR); tq = np.arange(n) / SR; f = rng.uniform(3500, 9800)
        s = np.sin(2 * np.pi * f * tq) * np.exp(-tq / 0.05) * rng.uniform(0.04, 0.1); a = int(t0 * SR); b = min(len(out), a + n)
        out[a:b] += pan(s[: b - a], rng.uniform(-0.8, 0.8))
    return reverb(out, 1.6, 10000, 0.4)
def s_click(): return s_tap(1.3) + np.concatenate([np.zeros(int(0.012 * SR)), s_tap(0.6)])[: len(s_tap())]
def s_whoosh(d, g=1.0):
    d = float(np.clip(d, 0.3, 1.2)); u = np.linspace(0, 1, int(d * SR)); env = np.sin(np.pi * u ** 0.8) ** 2
    x = tvbp(noise(d), 350, 2200, 0.9, 24) * env
    L = x * (0.35 + 0.65 * u); R = x * (1 - 0.65 * u)
    return np.stack([L, R], 1) * 0.42 * g
def s_pushin(d):
    d = max(0.5, d); u = np.linspace(0, 1, int(d * SR))
    x = tvbp(noise(d), 300, 3500, 1.0, 32) * u ** 1.8 + sweep(70, 160, d) * u ** 2 * 0.25
    return fade_out(x, 0.03) * 0.45
def s_logo():
    d = 2.4; bell = sum(np.sin(2 * np.pi * f * tt(d)) * edec(d, tau) * a for f, tau, a in [(523, 1.1, .5), (1046, .8, .35), (1568, .6, .25), (2093, .5, .2), (3136, .35, .12)])
    boom = sweep(90, 40, d) * edec(d, 0.3) * 0.7
    return reverb(att(bell + boom, 0.002) * 0.42, 2.6, 7000, 0.45)
def s_sting():
    d = 3.0; boom = np.tanh(sweep(85, 30, d) * edec(d, 0.6) * 2) * 0.8; crack = filt(noise(d), 'bandpass', [800, 4500]) * edec(d, 0.04)
    bell = sum(np.sin(2 * np.pi * f * tt(d)) * edec(d, tau) * a for f, tau, a in [(392, 1.4, .3), (784, 1.0, .25), (1176, .8, .2), (2352, .5, .12)])
    x = reverb(att(boom + crack + bell, 0.0015) * 0.75, 3.2, 6000, 0.45)
    sh = s_shimmer() * 0.8; y = np.zeros((max(len(x), len(sh)), 2)); y[: len(x)] += x; y[: len(sh)] += sh
    return y
def s_drone(d):
    u = np.linspace(0, 1, int(d * SR)); x = filt(noise(d), 'lowpass', 140) * 1.4 + (np.sin(2 * np.pi * 41 * tt(d)) + np.sin(2 * np.pi * 43.4 * tt(d))) * 0.35
    return fade_out(x * (0.25 + 0.75 * u ** 1.5), 0.04) * 0.35

# ---------- recipes for this video ----------
def s_draw(d):            # pen stroke drawing the logo arc: rising band of air + soft glide tone
    d = max(0.3, d); u = np.linspace(0, 1, int(d * SR))
    x = tvbp(noise(d), 900, 5200, 1.6, 24) * np.sin(np.pi * u ** 0.6) ** 1.5 * 0.5
    tone = sweep(330, 660, d) * np.sin(np.pi * u) * 0.05
    return reverb(fade_out(x + tone, 0.03) * 0.5, 1.2, 9000, 0.3)
def s_dot(i):             # logo dots: rising pentatonic plinks
    d = 0.5; f = [1318.5, 1568.0, 1760.0, 2093.0][i % 4]
    x = (np.sin(2 * np.pi * f * tt(d)) + 0.3 * np.sin(2 * np.pi * 2 * f * tt(d))) * edec(d, 0.09)
    return reverb(att(x, 0.001) * 0.13, 1.2, 9000, 0.3)
def s_land(g=1.0):        # card settles: felt thump + tiny click
    d = 0.3; th = sweep(120, 55, d) * edec(d, 0.05) * 0.55; cl = filt(noise(d), 'bandpass', [1800, 6000]) * edec(d, 0.003) * 0.35
    return reverb(att(th + cl, 0.0008) * 0.6 * g, 0.8, 6000, 0.18)
def s_ding(g=1.0):        # message arrives: two-note glassy ding
    d = 0.9; x = np.zeros(int(1.0 * SR))
    a = sum(np.sin(2 * np.pi * f * tt(d)) * edec(d, tau) * w for f, tau, w in [(2093, .35, 1), (4186, .2, .3), (6279, .12, .12)])
    b = sum(np.sin(2 * np.pi * f * tt(d)) * edec(d, tau) * w for f, tau, w in [(2637, .45, 1), (5274, .25, .25)])
    x[: len(a)] += a; k = int(0.085 * SR); x[k:k + len(b)] += b[: len(x) - k]
    return reverb(att(x, 0.001) * 0.16 * g, 1.4, 9000, 0.35)
def s_card(g=1.0):        # small card snapping onto the wall
    d = 0.12; x = filt(noise(d), 'bandpass', [1200, 5000]) * edec(d, 0.006) + sweep(900, 500, d) * edec(d, 0.02) * 0.4
    return x * 0.3 * g
def s_air(d, g=1.0):      # the photo behind the story changes: soft breath of air
    d = float(np.clip(d, 0.4, 1.2)); u = np.linspace(0, 1, int(d * SR))
    return filt(tvbp(noise(d), 500, 1800, 0.8, 16), 'lowpass', 2500) * np.sin(np.pi * u ** 0.9) ** 2 * 0.12 * g
def s_glint(g=1.0):       # light sweep across a card
    d = 0.5; u = np.linspace(0, 1, int(d * SR)); x = tvbp(noise(d), 4000, 11000, 2.0, 16) * np.sin(np.pi * u) ** 2 * 0.25
    s = sum(np.sin(2 * np.pi * f * tt(d)) * edec(d, 0.12) * a for f, a in [(5274, .05), (7040, .035)])
    return reverb((x + s) * g, 1.0, 11000, 0.35)


# ---------- message-app style sounds (original, synthesized) ----------
def blip(f0, f1, d, tau):
    return sweep(f0, f1, d) * edec(d, tau) * np.hanning(int(d * SR) * 2)[int(d * SR):][: int(d * SR)] ** 0.3
def s_msgin(g=1.0):       # message received: rounded two-step "bloop"
    x = np.zeros(int(0.5 * SR)); a = blip(700, 1050, 0.09, 0.04); b = blip(1050, 1580, 0.11, 0.05)
    x[: len(a)] += a; k = int(0.085 * SR); x[k:k + len(b)] += b
    return reverb(att(x, 0.002) * 0.3 * g, 0.9, 8000, 0.25)
def s_send(d, g=1.0):     # message sent: bright quick swoosh that flies off, ending in a soft tick
    d = float(np.clip(d, 0.25, 0.7)); u = np.linspace(0, 1, int(d * SR)); env = np.sin(np.pi * u ** 0.6) ** 2
    x = tvbp(noise(d), 900, 5500, 1.3, 20) * env * 0.5 + sweep(500, 1900, d) * env * 0.05
    L = x * (0.3 + 0.7 * u); R_ = x * (1 - 0.7 * u)
    return np.stack([L, R_], 1) * 0.42 * g
def s_typing(d=0.36):     # someone typing: soft key taps
    x = np.zeros(int((d + 0.1) * SR)); t0 = 0.0
    while t0 < d:
        k = s_key() * 0.8; a = int(t0 * SR); x[a:a + len(k)] += k[: len(x) - a]; t0 += rng.uniform(0.06, 0.11)
    return filt(x, 'highpass', 1200)
def s_bubble(g=1.0):      # small message bubble pops onto the wall
    f = rng.uniform(0.85, 1.25); d = 0.12
    x = sweep(380 * f, 1500 * f, 0.035); x = np.concatenate([x * np.hanning(len(x) * 2)[len(x):], np.zeros(int((d - 0.035) * SR))])
    y = sweep(900 * f, 1100 * f, d) * edec(d, 0.025) * 0.35; n = min(len(x), len(y)); x = x[:n] + y[:n]
    return x * 0.3 * g
def s_like(g=1.0):        # heart / like: bubbly pop + sparkle
    x = np.zeros(int(0.6 * SR)); p = blip(500, 1300, 0.07, 0.03); x[: len(p)] += p
    sp = sum(np.sin(2 * np.pi * f * tt(0.5)) * edec(0.5, 0.09) * a for f, a in [(3136, .22), (4699, .14)]); k = int(0.05 * SR); x[k:k + len(sp)] += sp[: len(x) - k]
    return reverb(att(x, 0.001) * 0.28 * g, 1.0, 10000, 0.3)
def s_notif(g=1.0):       # notification chime: three soft mallet notes rising
    x = np.zeros(int(1.2 * SR))
    for n, f in enumerate([1568, 2093, 2637]):
        d = 0.6; m = (np.sin(2 * np.pi * f * tt(d)) + 0.25 * np.sin(2 * np.pi * 4 * f * tt(d)) * edec(d, 0.02)) * edec(d, 0.18)
        a = int(n * 0.075 * SR); x[a:a + len(m)] += att(m, 0.001) * (0.8 + 0.1 * n)
    return reverb(x * 0.13 * g, 1.3, 9000, 0.3)
def s_rec(g=1.0):         # start recording: two short beeps
    x = np.zeros(int(0.4 * SR)); b = np.sin(2 * np.pi * 1320 * tt(0.07)) * np.hanning(int(0.07 * SR))
    x[: len(b)] += b; k = int(0.12 * SR); x[k:k + len(b)] += b
    return x * 0.16 * g

def s_open(g=1.0):        # first frame: deep whoom + air burst + sparkle as the ring portal opens
    d = 2.0; sub = np.tanh(sweep(64, 33, d) * edec(d, 0.45) * 1.8) * 0.7
    air = filt(noise(d), 'bandpass', [400, 3000]) * edec(d, 0.12) * 0.35
    x = reverb(att(sub + air, 0.003) * 0.8, 2.2, 5000, 0.35)
    sh = s_shimmer() * 0.6; y = np.zeros((max(len(x), len(sh)), 2)); y[: len(x)] += x; y[: len(sh)] += sh
    return y * g
def s_flyby(g=1.0):       # a card rushing past the camera
    d = 0.34; u = np.linspace(0, 1, int(d * SR)); f = rng.uniform(0.85, 1.2)
    return tvbp(noise(d), 600 * f, 3600 * f, 1.0, 16) * np.sin(np.pi * u ** 1.8) ** 2 * 0.3 * g

def s_shutter(g=1.0):     # camera shutter: two mechanical clicks + a short body
    x = np.zeros(int(0.35 * SR))
    for k0, a in [(0.0, 1.0), (0.055, 0.7)]:
        d = 0.05; c = filt(noise(d), 'bandpass', [1500, 7500]) * edec(d, 0.004) + sweep(900, 300, d) * edec(d, 0.01) * 0.5
        i = int(k0 * SR); x[i:i + len(c)] += c * a
    return reverb(att(x, 0.0005) * 0.55 * g, 0.5, 8000, 0.12)

# ---------- place cues ----------
sfx = np.zeros((N + SR * 4, 2))
def place(x, t, g=1.0, p=0.0):
    if x.ndim == 1: x = pan(x, p)
    a = int(round(t * SR))
    if a < 0: x = x[-a:]; a = 0
    b = min(len(sfx), a + len(x)); sfx[a:b] += x[: b - a] * g

R = lambda a=0.5: rng.uniform(-a, a)
for c in CUES['SFX']:
    t, ty, g, d = c['t'], c['type'], c.get('g', 1.0), c.get('dur', 0.5)
    if ty == 'drone': place(s_drone(d), t, 0.9)
    elif ty == 'open': place(s_open(g), t)
    elif ty == 'shutter': place(s_shutter(g), t)
    elif ty == 'flyby': place(s_flyby(g), t, 1.0, c.get('p', 0.0))
    elif ty == 'draw': place(s_draw(d), t)
    elif ty == 'dot': place(s_dot(c.get('i', 0)), t, 1.0, -0.4 + 0.27 * c.get('i', 0))
    elif ty == 'riser': place(s_riser(d), t, 0.8)
    elif ty == 'drip': place(s_drip(), t)
    elif ty == 'impact': place(s_impact(), t, 0.85)
    elif ty == 'scatter': place(s_swipe(0.45, g), t, 1.0, R(0.8))
    elif ty == 'whoosh': place(s_whoosh(d, g), t, 0.7)
    elif ty == 'land': place(s_land(g) * 0.5, t); place(s_msgin(g), t - 0.01, 0.75)
    elif ty == 'send': place(s_send(d, g), t, 0.8)
    elif ty == 'typing': place(s_typing(d), t, 0.7, R(0.2))
    elif ty == 'step': place([s_rec, s_msgin, lambda g: s_send(0.4, g)][c.get('i', 0) % 3](1.0), t, 0.9); place(s_pop(False) * 0.5, t - 0.1)
    elif ty == 'ding': place(s_notif(g), t, 0.85, R(0.3))
    elif ty == 'card': place(s_bubble(g), t, 1.1, R(0.7))
    elif ty == 'flip': place(s_swipe(d, g), t, 0.6, R(0.4))
    elif ty == 'glint': place(s_glint(g), t)
    elif ty == 'click': place(s_click() * g, t, 1.0, R(0.2))
    elif ty == 'heart': place(s_like(g), t, 1.0, R(0.7))
    elif ty == 'tick': place(s_tick(g), t, 1.0, R(0.25))
    elif ty == 'hit': place(s_hit(g), t)
    elif ty == 'pop': place(s_pop(g >= 1.0) * min(g, 1.0), t - 0.1)
    elif ty == 'air': place(s_air(d, g), t, 0.8)
    elif ty == 'beat': place(s_beat(g), t)
    elif ty == 'swirl': place(s_swirl(d), t, 0.8)
    elif ty == 'suck': place(s_suck(g), t)
    elif ty == 'logo': place(s_logo(), t)
    elif ty == 'sting': place(s_sting(), t)
    else: print('unknown cue', ty)
sfx = sfx[:N]

# ---------- voice: clean chain (ffmpeg) + FX ----------
import wave
def wwav(path, x):
    y = np.clip(x, -1, 1); y = (y * 32767).astype('<i2')
    with wave.open(path, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())
os.makedirs(f'{ROOT}/out', exist_ok=True)
tmp = f'{ROOT}/out/_vo_in.wav'; tmp2 = f'{ROOT}/out/_vo_proc.wav'
wwav(tmp, decode(f'{ROOT}/build/vo.wav') * 0.9)
chain = 'highpass=f=75,equalizer=f=280:t=q:w=1.2:g=-2.5,equalizer=f=3500:t=q:w=1.0:g=2.5,equalizer=f=9500:t=h:w=0.7:g=1.5,deesser=i=0.45:m=0.5:f=0.5,acompressor=threshold=-20dB:ratio=3:attack=6:release=120:makeup=3dB,alimiter=limit=0.89:attack=3:release=40'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', chain, '-ar', str(SR), '-ac', '2', '-c:a', 'pcm_s16le', tmp2], check=True)
vo = decode(tmp2); os.remove(tmp); os.remove(tmp2)
V = np.zeros((N + SR * 4, 2)); off = int(round(PRE * SR)); V[off:off + len(vo)] += vo[: len(V) - off]
WS = [w for L in TL['lines'] for w in L['w']]
def vseg(i, j=None):
    j = i if j is None else j; a, b = int(WS[i][0] * SR), int((WS[j][1] + 0.05) * SR); return V[a:b].copy()
fx = np.zeros_like(V)
# reverse swell into the first words «فيه حاجات»
tail = reverb(vseg(0, 1), 2.4, 6000, 1.0, dry=0.0); rev = tail[::-1] * np.linspace(0, 1, len(tail))[:, None] ** 2
end = int(WS[0][0] * SR) + int(0.03 * SR); st = max(0, end - len(rev)); fx[st:end] += rev[len(rev) - (end - st):] * 0.45
# «والثقة» lands with the impact: reverb bloom
wi = next(i for i, w in enumerate(WS) if w[0] >= TL['lines'][1]['s'] - 1e-6)
bloom = reverb(vseg(wi), 1.8, 5000, 1.0, dry=0.0); a = int(WS[wi][0] * SR); fx[a:a + len(bloom)] += bloom[: len(fx) - a] * 0.2
# last word «هنا» rings out under the sting
ring = reverb(vseg(len(WS) - 1), 2.8, 5500, 1.0, dry=0.0); a = int(WS[-1][0] * SR); fx[a:a + len(ring)] += ring[: len(fx) - a] * 0.22
voice = (V + fx)[:N]

# ---------- duck SFX under voice ----------
from scipy.ndimage import maximum_filter1d, minimum_filter1d
pw = (voice ** 2).mean(1); win = int(0.03 * SR)
rms = np.sqrt(np.convolve(pw, np.ones(win) / win, 'same'))
hold = maximum_filter1d(rms, size=int(0.12 * SR))
r = np.exp(-1 / (0.06 * SR)); env = sg.lfilter([1 - r], [1, -r], hold)
thr = np.percentile(env[env > 1e-4], 60)
# split ducking: the speech band clears deeper (up to -10 dB) while the low thumps keep their punch (up to -4 dB)
k = np.clip(env / thr, 0, 1)[:, None]; lo = filt(sfx, 'lowpass', 250, 4); hi = sfx - lo
sfxd = (lo * (1 - 0.37 * k) + hi * (1 - 0.68 * k)) * 0.62
mix = voice + sfxd

# ---------- loudness: -14 LUFS / -1 dBTP ----------
def measure(x):
    wwav(f'{ROOT}/out/_m.wav', x)
    err = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f'{ROOT}/out/_m.wav', '-af', 'loudnorm=I=-14:TP=-1:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    os.remove(f'{ROOT}/out/_m.wav'); j = json.loads(err[err.rindex('{'):err.rindex('}') + 1]); return float(j['input_i']), float(j['input_tp'])
def limit(x, ceil):
    up = sg.resample_poly(x, 4, 1, axis=0); a = np.abs(up).max(1).reshape(-1, 4).max(1)[: len(x)]
    g = np.minimum(1, ceil / (a + 1e-9)); look = int(0.004 * SR)
    gm = minimum_filter1d(g, size=2 * look + 1)
    rr = np.exp(-1 / (0.08 * SR)); gs = sg.lfilter([1 - rr], [1, -rr], gm - 1) + 1
    return x * np.minimum(gm, gs)[:, None]
for it in range(3):
    I, TP = measure(mix); print(f'pass {it}: I={I:.2f} LUFS TP={TP:.2f}')
    if abs(I + 14) < 0.3 and TP <= -1.0: break
    mix = limit(mix * 10 ** ((-14 - I) / 20), 10 ** (-1.4 / 20))
wwav(f'{ROOT}/out/mix.wav', mix)
if '--stems' in sys.argv: wwav(f'{ROOT}/out/_sfx.wav', sfxd); wwav(f'{ROOT}/out/_voice.wav', voice)
print('cues', len(CUES['SFX']))
