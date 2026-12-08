"""Procedural SFX library for series 3 (V11-V20). Every video has its own sound family; nothing is shared
between videos except low-level DSP helpers. All sounds are synthesized (free, no samples, no music).
Each generator returns a stereo float array (N, 2) at SR."""
import numpy as np
from scipy import signal as sg

SR = 48000
R = np.random.default_rng(3)


# ---------------------------------------------------------------- helpers
def t_(d): return np.arange(int(SR * d)) / SR
def noise(d, seed=None):
    g = np.random.default_rng(seed) if seed is not None else R
    return g.standard_normal(int(SR * d))
def pink(d):
    x = noise(d); X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); f[0] = 1
    return np.fft.irfft(X / np.sqrt(f), len(x)) * 30
def bp(x, lo, hi, o=2): return sg.sosfilt(sg.butter(o, [lo, min(hi, SR * 0.45)], "band", fs=SR, output="sos"), x)
def lp(x, f, o=2): return sg.sosfilt(sg.butter(o, min(f, SR * 0.45), "low", fs=SR, output="sos"), x)
def hp(x, f, o=2): return sg.sosfilt(sg.butter(o, f, "high", fs=SR, output="sos"), x)
def peak(x, f, q=8.0):
    b, a = sg.iirpeak(f, q, fs=SR); return sg.lfilter(b, a, x)
def env(d, a=0.005, dec=0.2, hold=0.0):
    t = t_(d); return np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a - hold) / dec)
def adsr(d, a, r):
    t = t_(d); return np.minimum(1, t / max(a, 1e-4)) * np.minimum(1, np.maximum(0, d - t) / max(r, 1e-4))
def nrm(x, p=1.0): return p * x / (np.abs(x).max() + 1e-9)
def osc(freq, d, kind="sin", ph=0.0):
    f = np.broadcast_to(np.asarray(freq, float), (int(SR * d),)) if np.ndim(freq) else np.full(int(SR * d), float(freq))
    p = 2 * np.pi * np.cumsum(f) / SR + ph
    if kind == "sin": return np.sin(p)
    if kind == "sq": return np.sign(np.sin(p))
    if kind == "tri": return 2 / np.pi * np.arcsin(np.sin(p))
    if kind == "saw": return 2 * ((p / (2 * np.pi)) % 1) - 1
    if kind == "pulse": return np.where((p / (2 * np.pi)) % 1 < 0.25, 1.0, -1.0)
def glide(f0, f1, d, curve=1.0): return f0 * (f1 / f0) ** (np.linspace(0, 1, int(SR * d)) ** curve)
def modal(d, freqs, decs, amps, exc=None):
    t = t_(d); y = np.zeros_like(t)
    for f, dc, a in zip(freqs, decs, amps): y += a * np.sin(2 * np.pi * f * t) * np.exp(-t / dc)
    if exc is not None: y = sg.fftconvolve(exc, y)[:len(t)]
    return y
_IR = {}
def room(x, size=0.8, wet=0.2, bright=6000, seed=1):
    key = (size, bright, seed)
    if key not in _IR:
        t = t_(size); ir = lp(np.random.default_rng(seed).standard_normal(len(t)), bright) * np.exp(-t / (size / 5))
        _IR[key] = ir / np.sqrt((ir ** 2).sum())
    y = sg.fftconvolve(x, _IR[key])
    out = np.pad(x, (0, len(y) - len(x))) * (1 - wet) + y * wet
    return out
def st(x, pan=0.0, width=0.0):
    """mono -> stereo with pan (-1 L .. 1 R) and optional decorrelated width"""
    if np.ndim(pan):
        pan = np.asarray(pan, float)
        if len(pan) != len(x): pan = np.interp(np.linspace(0, 1, len(x)), np.linspace(0, 1, len(pan)), pan)
    else: pan = np.full(x.shape, float(pan))
    l = x * np.cos((pan + 1) * np.pi / 4); r = x * np.sin((pan + 1) * np.pi / 4)
    if width:
        dly = int(SR * 0.011); r = (1 - width) * r + width * np.concatenate([np.zeros(dly), r[:-dly]])
    return np.stack([l, r], 1) * 1.414
def mix(*xs):
    L = max(len(x) for x in xs); y = np.zeros(L)
    for x in xs: y[:len(x)] += x
    return y
def cat(*xs): return np.concatenate(xs)
def at(L, *parts):
    """mix (offset_sec, mono) parts into a buffer of L seconds"""
    y = np.zeros(int(SR * L))
    for off, x in parts:
        i = int(SR * off); n = min(len(x), len(y) - i)
        if n > 0: y[i:i + n] += x[:n]
    return y
def crush(x, bits=6, down=6):
    y = np.repeat(x[::down], down)[:len(x)]; q = 2 ** bits
    return np.round(y * q) / q
def sat(x, k=2.0): return np.tanh(k * x) / np.tanh(k)


# ======================================================== V11  VHS / tape
def vhs_play():  # chunky mechanical button + head drum spinning up
    clk = modal(0.25, [1900, 3100, 5200], [0.012, 0.008, 0.005], [1, .6, .3], bp(noise(0.01), 1500, 7000))
    thunk = lp(noise(0.12), 400) * env(0.12, 0.002, 0.03)
    motor = osc(glide(30, 118, 0.6, 0.5), 0.6, "saw"); motor = lp(motor, 900) * adsr(0.6, 0.2, 0.25) * 0.25
    whine = osc(glide(400, 1800, 0.6, 0.6), 0.6) * adsr(0.6, 0.3, 0.2) * 0.05
    y = at(0.9, (0, nrm(clk) * .8), (0, nrm(thunk) * .9), (0.08, motor), (0.12, whine))
    return st(room(y, 0.4, 0.12), 0.1)
def vhs_rewind(d=1.3):  # fast spooling: rising chattery squeal + motor
    t = t_(d); f = glide(300, 2600, d, 0.7)
    chat = bp(noise(d), 600, 7000) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * np.cumsum(f / 6) / SR)))
    sq = (osc(f, d, "saw") * 0.3 + osc(f * 1.5, d) * 0.2) * (0.7 + 0.3 * np.sin(2 * np.pi * 23 * t))
    mot = lp(osc(glide(80, 160, d), d, "sq"), 500) * 0.3
    y = (bp(chat, 800, 9000) * 0.5 + lp(sq, 5000) + mot) * adsr(d, 0.08, 0.12)
    stop = lp(noise(0.15), 300) * env(0.15, 0.001, 0.04)
    return st(cat(nrm(y) * 0.9, nrm(stop) * 0.8), np.linspace(-0.4, 0.4, int(SR * d) + len(stop)))
def vhs_stop():  # STOP key: clunk + motor winds down
    clunk = modal(0.4, [140, 260, 820], [0.08, 0.05, 0.02], [1, .7, .3], lp(noise(0.01), 3000))
    down = lp(osc(glide(118, 25, 0.5, 0.5), 0.5, "saw"), 600) * adsr(0.5, 0.01, 0.3) * 0.4
    return st(room(at(0.7, (0, nrm(clunk)), (0.02, down)), 0.4, 0.15))
def vhs_static(d=0.35):  # tracking noise burst with dropouts
    x = hp(noise(d), 300); gate = (np.random.default_rng(5).random(int(d * 60) + 2) > 0.35).repeat(int(SR / 60) + 1)[:len(x)]
    x = x * (0.4 + 0.6 * gate) * adsr(d, 0.005, 0.08); x += 0.4 * osc(15734, d) * adsr(d, 0.01, 0.05)
    return st(nrm(x) * 0.8, 0, 0.6)
def vhs_bed(d):  # quiet tape hiss + hum + head wow
    t = t_(d); x = lp(hp(pink(d), 2500), 9000) * 0.12 + osc(60, d) * 0.03 + osc(180, d) * 0.012
    return st(x * (0.85 + 0.15 * np.sin(2 * np.pi * 0.7 * t)), 0, 0.8)
def gulp():  # muffled swallow: low formant glide + click
    d = 0.45; y = osc(glide(260, 110, d, 0.8), d) * env(d, 0.03, 0.12)
    y += lp(noise(d), 500) * env(d, 0.01, 0.06) * 0.5
    return st(lp(nrm(y), 1200))
def burn_fizz(d=1.1):  # caustic sizzle
    t = t_(d); x = bp(noise(d), 2500, 11000) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 7 * t))) * adsr(d, 0.05, 0.5)
    pops = np.zeros_like(t); rr = np.random.default_rng(9)
    for k in rr.integers(0, len(t) - 400, 50): pops[k:k + 300] += rr.normal(0, 1, 300) * np.exp(-np.arange(300) / 40)
    return st(nrm(x + hp(pops, 2000) * 0.7) * 0.8, 0, 0.7)
def vhs_eject():  # eject: motor + spring clack + cassette pushed out
    mot = lp(osc(glide(90, 60, 0.5), 0.5, "sq"), 400) * adsr(0.5, 0.05, 0.1) * 0.4
    clack = modal(0.3, [900, 1700, 2900, 4100], [0.03, 0.02, 0.012, 0.008], [1, .8, .5, .3], bp(noise(0.006), 800, 8000))
    slide = bp(noise(0.25), 1200, 5000) * adsr(0.25, 0.02, 0.1) * 0.3
    spring = osc(glide(2400, 1700, 0.12), 0.12) * env(0.12, 0.001, 0.03) * 0.3
    return st(room(at(1.0, (0, mot), (0.45, nrm(clack)), (0.47, spring), (0.5, slide)), 0.5, 0.18))
def ui_tick_vhs():  # tiny OSD tick
    return st(osc(3200, 0.03, "sq") * env(0.03, 0.001, 0.008) * 0.25)


# ======================================================== V12  comic
def page_turn():
    d = 0.55; t = t_(d)
    flutter = bp(noise(d), 700, 6000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 9 * t ** 1.4))) * np.sin(np.pi * t / d) ** 1.5
    snap = bp(noise(0.05), 2000, 9000) * env(0.05, 0.001, 0.01)
    return st(room(at(0.75, (0, flutter), (0.45, snap * 1.5)), 0.4, 0.1), np.linspace(0.5, -0.5, int(SR * 0.75)))
def comic_swish(up=True):
    d = 0.28; f = glide(500, 3800, d) if up else glide(3500, 500, d)
    x = sg.lfilter([1], [1], noise(d)); y = np.zeros_like(x)
    for i0 in range(0, len(x), 480):  # time-varying bandpass in blocks
        fc = f[i0]; y[i0:i0 + 480] = bp(x[i0:i0 + 960], fc * 0.6, fc * 1.6)[:len(y[i0:i0 + 480])]
    return st(nrm(y * np.sin(np.pi * t_(d) / d) ** 1.2) * 0.7, 0.3 if up else -0.3)
def comic_pow():  # cartoon punch: kick + snare crack + spring
    kick = osc(glide(160, 45, 0.25, 0.4), 0.25) * env(0.25, 0.001, 0.09)
    crack = bp(noise(0.15), 1200, 8000) * env(0.15, 0.001, 0.03)
    boing = osc(glide(180, 420, 0.3) * (1 + 0.08 * np.sin(2 * np.pi * 22 * t_(0.3))), 0.3, "tri") * env(0.3, 0.005, 0.1) * 0.35
    return st(room(at(0.6, (0, sat(kick * 1.6)), (0, crack * 0.7), (0.04, boing)), 0.5, 0.15))
def back_blow(i=0):  # dry wooden thump on a back, pitched by count
    f0 = 95 * 2 ** (i / 12)
    body = modal(0.3, [f0, f0 * 2.3, f0 * 4.1], [0.06, 0.03, 0.015], [1, .5, .2], lp(noise(0.008), 2500))
    slap = bp(noise(0.03), 900, 4000) * env(0.03, 0.001, 0.006)
    return st(room(at(0.45, (0, nrm(body)), (0, slap * 0.5)), 0.3, 0.12), [-0.2, 0.2, -0.1, 0.1, 0][i % 5])
def bubble_pop(p=1.0):
    d = 0.12; y = osc(glide(380 * p, 1200 * p, d, 0.5), d) * env(d, 0.002, 0.03)
    return st(nrm(y) * 0.5)
def choke_cough():  # muffled cough x2
    def one():
        d = 0.22; x = bp(noise(d), 300, 2200) * env(d, 0.004, 0.06); x += osc(glide(180, 120, d), d) * env(d, 0.004, 0.05) * 0.4
        return lp(x, 1800)
    return st(room(at(0.7, (0, nrm(one())), (0.3, nrm(one()) * 0.8)), 0.3, 0.1))
def silence_suck():  # air sucked out: reverse-ish noise swell then cut
    d = 0.5; x = lp(noise(d), 1500) * (t_(d) / d) ** 3
    return st(nrm(x) * 0.6)
def tada_spark():  # bright plucky sparkle (not music: one rising glitter)
    y = np.zeros(int(SR * 0.8))
    for k, f in enumerate([1320, 1760, 2349, 2960]):
        i = int(SR * k * 0.05); s = osc(f, 0.6, "tri") * env(0.6, 0.002, 0.12)
        y[i:i + len(s)] += s[:len(y) - i]
    return st(room(nrm(y) * 0.5, 0.8, 0.3), 0, 0.5)
def mag_slam():  # magazine closing: paper whoosh + thick slap
    w = bp(noise(0.3), 500, 4000) * (t_(0.3) / 0.3) ** 2
    slap = lp(noise(0.2), 1800) * env(0.2, 0.001, 0.04) + osc(glide(120, 60, 0.2), 0.2) * env(0.2, 0.001, 0.06) * 0.8
    return st(room(at(0.7, (0, w * 0.5), (0.3, nrm(slap))), 0.5, 0.15))


# ======================================================== V13  GPS / desert
def gps_ping(f=1568):
    y = (osc(f, 0.9) + 0.35 * osc(f * 2.01, 0.9) + 0.12 * osc(f * 3.98, 0.9)) * env(0.9, 0.003, 0.22)
    return st(room(nrm(y) * 0.45, 1.2, 0.35, 9000), 0, 0.4)
def snake_hiss(d=1.4):
    t = t_(d); x = bp(noise(d), 3500, 12000) * adsr(d, 0.25, 0.4) * (0.8 + 0.2 * np.sin(2 * np.pi * 3 * t))
    rattle = bp(noise(d), 2000, 6000) * (np.sin(2 * np.pi * 52 * t) > 0.6) * adsr(d, 0.3, 0.3) * 0.25
    return st(nrm(x + rattle) * 0.75, np.linspace(-0.6, 0.3, len(t)), 0.5)
def car_rise(d=1.2, f0=70, f1=190):  # small engine revving (the venom "car" speeding up)
    f = glide(f0, f1, d, 0.8); x = osc(f, d, "saw") + 0.5 * osc(f * 0.5, d, "sq")
    x = lp(x, 900) * adsr(d, 0.08, 0.2) * (0.85 + 0.15 * np.sin(2 * np.pi * f / 8 * t_(d)))
    return st(nrm(x) * 0.5, np.linspace(0.4, -0.4, len(x)))
def barrier():  # metal road barrier slam
    y = modal(0.9, [310, 587, 1140, 1830, 2760], [0.35, 0.25, 0.16, 0.1, 0.06], [1, .7, .5, .35, .2], bp(noise(0.004), 500, 9000))
    thud = lp(noise(0.15), 300) * env(0.15, 0.001, 0.04)
    return st(room(mix(nrm(y) * 0.7, thud * 0.6), 0.9, 0.25))
def reroute():  # two tones down, two up (nav recalculating)
    def tn(f): return (osc(f, 0.13) + 0.3 * osc(f * 2, 0.13)) * adsr(0.13, 0.005, 0.04)
    y = at(0.75, (0, tn(1046)), (0.15, tn(784)), (0.38, tn(784)), (0.53, tn(1175)))
    return st(room(nrm(y) * 0.45, 0.6, 0.2))
def desert_wind(d):
    t = t_(d); g = 0.55 + 0.45 * np.sin(2 * np.pi * 0.11 * t) * np.sin(2 * np.pi * 0.037 * t + 1)
    x = lp(pink(d), 900) * g + bp(noise(d), 1800, 3200) * 0.03 * g
    return st(nrm(x) * 0.22, 0.2 * np.sin(2 * np.pi * 0.05 * t), 0.9)
def map_zoom(out=True):
    d = 0.5; f = glide(200, 1400, d) if out else glide(1400, 200, d)
    y = (osc(f, d, "tri") * 0.3 + bp(noise(d), 300, 3000) * 0.5) * np.sin(np.pi * t_(d) / d)
    return st(nrm(y) * 0.45, 0, 0.6)
def pin_drop():
    y = mix(osc(glide(900, 520, 0.18), 0.18) * env(0.18, 0.002, 0.05), lp(noise(0.05), 600) * env(0.05, 0.001, 0.01))
    return st(nrm(y) * 0.45)
def arrived():
    y = at(1.3, (0, osc(988, 1.0) * env(1.0, 0.004, 0.3)), (0.12, osc(1318, 1.1) * env(1.1, 0.004, 0.4)))
    return st(room(nrm(y) * 0.5, 1.2, 0.35, 9000), 0, 0.5)


# ======================================================== V14  8-bit
def chip_note(f, d, kind="pulse", v=0.3, sweep=1.0):
    return crush(osc(glide(f, f * sweep, d) if sweep != 1 else f, d, kind) * adsr(d, 0.002, 0.02) * v, 5, 2)
def chip_start():
    y = at(0.9, *[(i * 0.075, chip_note(f, 0.09)) for i, f in enumerate([523, 659, 784, 1046, 784, 1046, 1318])])
    return st(y, 0, 0.3)
def chip_blip(i=0): return st(chip_note([880, 988, 1046, 932][i % 4], 0.035, "sq", 0.12))
def chip_boing():
    d = 0.22; return st(crush(osc(glide(220, 660, d, 0.5) * (1 + 0.05 * np.sin(2 * np.pi * 30 * t_(d))), d, "sq") * adsr(d, 0.003, 0.05) * 0.25, 5, 2))
def chip_hit():
    nz = crush(noise(0.12) * env(0.12, 0.001, 0.03), 4, 8) * 0.5
    clang = crush(osc(1760, 0.3, "sq") * env(0.3, 0.001, 0.08) * 0.25 + osc(2637, 0.3, "sq") * env(0.3, 0.001, 0.05) * 0.15, 5, 2)
    return st(at(0.4, (0, nz), (0.05, clang)))
def chip_shield():  # "immune" bloop
    return st(at(0.5, (0, chip_note(392, 0.1, "tri", 0.4)), (0.1, chip_note(311, 0.25, "tri", 0.4, 0.8))))
def chip_multiply(i=0):
    f = [262, 330, 392, 523][i % 4]; return st(at(0.25, (0, chip_note(f, 0.06, "pulse", 0.2)), (0.07, chip_note(f * 2, 0.08, "pulse", 0.2))))
def chip_ach():
    y = at(0.7, *[(i * 0.06, chip_note(f, 0.08, "sq", 0.18)) for i, f in enumerate([784, 988, 1175, 1568])])
    return st(y, 0, 0.3)
def chip_clear():
    seq = [(0, 523, .1), (.1, 659, .1), (.2, 784, .1), (.3, 1046, .35), (.3, 659, .35)]
    return st(at(1.0, *[(o, chip_note(f, d, "sq", 0.2)) for o, f, d in seq]), 0, 0.3)
def chip_dissolve():
    d = 0.35; return st(crush(noise(d) * adsr(d, 0.01, 0.2) * 0.25 + osc(glide(1200, 200, d), d, "sq") * adsr(d, 0.01, 0.1) * 0.12, 3, 10), 0, 0.5)
def chip_tick(): return st(chip_note(2093, 0.03, "sq", 0.12))


# ======================================================== V15  calendar / pharmacy
def page_rip(d=0.32):
    t = t_(d); grit = bp(noise(d), 1500, 9000) * (0.4 + 0.6 * (np.random.default_rng(4).random(len(t)) > 0.7))
    x = grit * adsr(d, 0.01, 0.05) * (1 - 0.5 * t / d)
    return st(room(nrm(x) * 0.7, 0.3, 0.08), np.linspace(-0.4, 0.4, len(t)))
def page_flick(): return page_rip(0.09)
def droplet():  # water drop plop (bubble resonance)
    d = 0.35; t = t_(d); f = 900 + 1700 * (t / d) ** 0.5
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.001, 0.05)
    tick = bp(noise(0.004), 3000, 9000)
    return st(room(at(0.6, (0, tick * 0.3), (0.002, nrm(y) * 0.6)), 0.7, 0.3))
def rubber_stamp():
    y = mix(lp(noise(0.2), 900) * env(0.2, 0.001, 0.03), osc(glide(110, 70, 0.15), 0.15) * env(0.15, 0.001, 0.05) * 0.8)
    return st(room(nrm(y) * 0.9, 0.3, 0.1))
def sticky_note():
    peel = bp(noise(0.12), 2500, 8000) * adsr(0.12, 0.01, 0.03) * 0.5
    press = lp(noise(0.05), 1200) * env(0.05, 0.001, 0.012)
    return st(at(0.3, (0, peel), (0.14, press)), 0.2)
def cap_click():
    y = modal(0.1, [2600, 4300, 6100], [0.008, 0.005, 0.003], [1, .6, .3], bp(noise(0.003), 2000, 9000))
    return st(nrm(y) * 0.6)
def marker_write(d=0.5):
    t = t_(d); x = bp(noise(d), 2000, 7000) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 6 * t))) * adsr(d, 0.02, 0.05)
    return st(nrm(x) * 0.35)
def glass_soft(f=2093):  # clean airy chime for the pharmacy world
    y = (osc(f, 1.2) + 0.4 * osc(f * 2.76, 1.2) + 0.2 * osc(f * 5.4, 1.2)) * env(1.2, 0.002, 0.25)
    return st(room(nrm(y) * 0.3, 1.0, 0.3, 10000), 0, 0.5)


# ======================================================== V16  cinema / CO
def ember_bed(d):
    t = t_(d); base = lp(pink(d), 600) * 0.25
    pops = np.zeros_like(t); rr = np.random.default_rng(16)
    for k in rr.integers(0, len(t) - 2000, int(d * 9)):
        L = rr.integers(80, 900); pops[k:k + L] += rr.normal(0, 1, L) * np.exp(-np.arange(L) / (L / 5)) * rr.uniform(0.2, 1)
    return st(nrm(base + bp(pops, 900, 7000)) * 0.5, 0, 0.6)
def crackle_close():
    rr = np.random.default_rng(161); y = np.zeros(int(SR * 0.6))
    for k in rr.integers(0, len(y) - 2000, 9):
        L = rr.integers(200, 1500); y[k:k + L] += rr.normal(0, 1, L) * np.exp(-np.arange(L) / (L / 6))
    return st(room(nrm(bp(y, 600, 8000)) * 0.8, 0.5, 0.15), -0.2)
def doom_boom():
    d = 2.2; sub = osc(glide(55, 32, d, 0.5), d) * env(d, 0.01, 0.6)
    air = lp(noise(d), 200) * env(d, 0.02, 0.4) * 0.5
    return st(room(nrm(sub + air), 2.0, 0.35, 2500), 0, 0.3)
def night_wind(d):
    t = t_(d); g = 0.5 + 0.5 * np.sin(2 * np.pi * 0.07 * t + 0.5) ** 2
    x = bp(pink(d), 150, 1200) * g
    whist = bp(noise(d), 600, 900) * g * 0.08
    return st(nrm(x + whist) * 0.18, 0.4, 0.9)
def sleep_breath(d, slow=1.0):  # breathing that slows down
    t = t_(d); rate = 0.32 * (1 - 0.55 * slow * t / d); ph = 2 * np.pi * np.cumsum(rate) / SR
    amp = np.maximum(0, np.sin(ph)) ** 2 * (1 - 0.6 * slow * t / d)
    return st(lp(bp(noise(d), 300, 2500), 1800) * amp * 0.15, 0, 0.4)
def co_alarm():
    y = at(1.6, *[(k * 0.4, osc(3100, 0.2, "sq") * adsr(0.2, 0.004, 0.01) * 0.18) for k in range(4)])
    return st(lp(y, 6000))
def window_open():
    creak = osc(glide(180, 260, 0.5) * (1 + 0.04 * np.sign(np.sin(2 * np.pi * 37 * t_(0.5)))), 0.5, "saw")
    creak = bp(creak, 300, 2500) * adsr(0.5, 0.05, 0.1) * 0.35
    latch = modal(0.15, [1400, 2700], [0.02, 0.01], [1, .5], bp(noise(0.003), 1000, 6000))
    air = lp(noise(1.2), 1600) * adsr(1.2, 0.3, 0.6) * 0.6
    return st(room(at(1.8, (0, nrm(latch) * 0.6), (0.1, creak), (0.45, air)), 0.6, 0.15), 0, 0.7)
def birds(d=2.5):
    y = np.zeros(int(SR * d)); rr = np.random.default_rng(22)
    for k in range(9):
        o = rr.uniform(0, d - 0.3); f0 = rr.uniform(2800, 4200); n = rr.integers(2, 5)
        for j in range(n):
            s = osc(glide(f0, f0 * rr.uniform(1.2, 1.5), 0.07), 0.07) * np.sin(np.pi * t_(0.07) / 0.07)
            i = int(SR * (o + j * 0.09)); y[i:i + len(s)] += s[:len(y) - i] * rr.uniform(0.3, 1)
    return st(room(y * 0.12, 1.2, 0.3, 9000), np.sin(np.linspace(0, 6, len(y))) * 0.5, 0.6)
def relief_breath():
    d = 1.3; x = bp(noise(d), 250, 2200) * np.sin(np.pi * t_(d) / d) ** 2
    return st(lp(x, 1800) * 0.35, 0, 0.3)
def film_tick():  # projector-ish soft gate click
    return st(bp(noise(0.01), 1500, 5000) * env(0.01, 0.0005, 0.002) * 0.2)


# ======================================================== V17  chemistry lab
def lab_fizz(d=1.4, big=True):
    t = t_(d); x = bp(noise(d), 1800, 12000) * adsr(d, 0.01, 0.6)
    rr = np.random.default_rng(17); bub = np.zeros_like(t)
    for k in rr.integers(0, len(t) - 3000, 90 if big else 30):
        f = rr.uniform(500, 2500); L = 1500; s = np.sin(2 * np.pi * f * (1 + 2 * np.arange(L) / L) * np.arange(L) / SR) * np.exp(-np.arange(L) / 300)
        bub[k:k + L] += s * rr.uniform(0.1, 0.5)
    return st(nrm(x * (1.0 if big else 0.5) + bub * 0.6) * 0.75, 0, 0.7)
def glass_clink(i=0):
    f = [2350, 2620, 2210][i % 3]; y = modal(1.4, [f, f * 2.32, f * 4.25, f * 6.8], [0.5, 0.3, 0.15, 0.08], [1, .5, .3, .15], bp(noise(0.002), 2000, 12000))
    return st(room(nrm(y) * 0.45, 0.9, 0.25, 11000), [-0.3, 0.3, 0][i % 3])
def chalk(d=0.6):
    t = t_(d); strokes = (np.sin(2 * np.pi * 4.5 * t) > -0.2)
    x = bp(noise(d), 1500, 6000) * strokes * adsr(d, 0.02, 0.05) * (0.7 + 0.3 * np.sin(2 * np.pi * 70 * t))
    return st(nrm(x) * 0.4, 0.2)
def boil_bubbles(d=1.2):
    y = np.zeros(int(SR * d)); rr = np.random.default_rng(171)
    for k in range(int(d * 22)):
        o = rr.uniform(0, d - 0.1); f = rr.uniform(180, 600); L = int(SR * 0.08)
        s = np.sin(2 * np.pi * np.cumsum(f * (1 + 1.5 * np.arange(L) / L)) / SR) * np.exp(-np.arange(L) / (L / 4))
        i = int(SR * o); y[i:i + L] += s[:len(y) - i] * rr.uniform(0.2, 1)
    return st(lp(y, 2500) * 0.35 * adsr(d, 0.1, 0.3), 0, 0.5)
def gas_hiss(d=1.6):
    x = hp(noise(d), 4000) * adsr(d, 0.4, 0.5) + bp(noise(d), 800, 2000) * adsr(d, 0.4, 0.5) * 0.3
    return st(nrm(x) * 0.5, np.linspace(-0.5, 0.5, int(SR * d)), 0.6)
def cough_short():
    d = 0.2; x = bp(noise(d), 400, 2600) * env(d, 0.003, 0.05) + osc(glide(210, 140, d), d) * env(d, 0.003, 0.04) * 0.5
    return st(room(lp(nrm(x), 2200) * 0.6, 0.3, 0.12))
def lab_beep(f=1200): return st(osc(f, 0.09) * adsr(0.09, 0.004, 0.03) * 0.2)
def pour(d=0.9):
    t = t_(d); x = bp(noise(d), 400, 3000) * (0.7 + 0.3 * np.sin(2 * np.pi * 13 * t)); x = peak(x, 1100, 3)
    return st(nrm(x * adsr(d, 0.08, 0.2)) * 0.5, -0.2, 0.4)
def bloop_last():
    d = 0.3; return st(room(osc(glide(300, 900, d, 0.4), d) * env(d, 0.002, 0.07) * 0.5, 0.6, 0.2))


# ======================================================== V18  split screen / first aid
def cork_pop():
    pop = mix(bp(noise(0.02), 500, 4000) * env(0.02, 0.0005, 0.004), osc(glide(900, 400, 0.05), 0.05) * env(0.05, 0.001, 0.01) * 0.6)
    return st(room(nrm(pop), 0.5, 0.2))
def gush(d=0.6):
    t = t_(d); x = bp(noise(d), 300, 4000) * env(d, 0.01, 0.2)
    rr = np.random.default_rng(18); drops = np.zeros_like(t)
    for k in rr.integers(0, len(t) - 2000, 25):
        L = 900; drops[k:k + L] += np.sin(2 * np.pi * rr.uniform(800, 2400) * np.arange(L) / SR) * np.exp(-np.arange(L) / 150)
    return st(nrm(x + drops * 0.3) * 0.6, 0, 0.6)
def divider_swoosh(dirn=1):
    d = 0.32; x = lp(noise(d), 2500) * np.sin(np.pi * t_(d) / d) ** 2
    return st(nrm(x) * 0.5, np.linspace(-0.7 * dirn, 0.7 * dirn, int(SR * d)))
def wrong_buzz():
    d = 0.35; x = lp(osc(150, d, "sq") + osc(156, d, "saw"), 1500) * adsr(d, 0.005, 0.04)
    return st(nrm(x) * 0.3, 0.4)
def right_ting():
    y = (osc(1760, 0.9) + 0.3 * osc(3520, 0.9) + 0.15 * osc(5280, 0.9)) * env(0.9, 0.002, 0.2)
    return st(room(nrm(y) * 0.35, 0.8, 0.25, 10000), -0.4)
def tape_rip():
    d = 0.4; t = t_(d); x = bp(noise(d), 800, 6000) * (0.5 + 0.5 * (np.sin(2 * np.pi * 180 * t) > 0)) * adsr(d, 0.02, 0.05)
    return st(nrm(x) * 0.5, 0.2)
def gauze_wrap(d=0.8):
    t = t_(d); x = bp(noise(d), 1200, 7000) * (0.5 + 0.5 * np.sin(2 * np.pi * 2.6 * t) ** 2) * adsr(d, 0.05, 0.1)
    return st(nrm(x) * 0.35, 0.3 * np.sin(2 * np.pi * 1.3 * t), 0.5)
def soft_pulse():
    y = osc(62, 0.35) * env(0.35, 0.01, 0.1); return st(nrm(y) * 0.4)
def door_shut():
    y = lp(noise(0.3), 700) * env(0.3, 0.002, 0.06) + osc(glide(90, 55, 0.3), 0.3) * env(0.3, 0.002, 0.1)
    latch = modal(0.2, [1800, 3100], [0.02, 0.012], [1, .5], bp(noise(0.003), 1000, 7000))
    return st(room(at(0.6, (0, nrm(y)), (0.02, nrm(latch) * 0.4)), 0.5, 0.15))


# ======================================================== V19  electricity
def zap(d=0.6):
    t = t_(d); rr = np.random.default_rng(19)
    arcs = np.zeros_like(t)
    for k in rr.integers(0, len(t) - 600, 120):
        L = rr.integers(60, 500); arcs[k:k + L] += rr.normal(0, 1, L) * np.exp(-np.arange(L) / (L / 4))
    buzz = osc(100, d, "saw") * 0.4 + osc(150, d, "sq") * 0.2
    x = hp(arcs, 1500) * 0.8 + lp(buzz, 3000) * (0.5 + 0.5 * (rr.random(len(t)) > 0.4))
    return st(sat(nrm(x * adsr(d, 0.002, 0.15)), 2.5) * 0.85, 0, 0.5)
def hum50(d):
    t = t_(d); x = osc(50, d) * 0.6 + osc(100, d) * 0.4 + osc(150, d, "saw") * 0.12 + osc(250, d) * 0.08
    x = x * (0.9 + 0.1 * np.sin(2 * np.pi * 0.8 * t))
    return st(lp(x, 1200) * 0.18, 0, 0.3)
def breaker():
    y = modal(0.5, [180, 420, 980, 2300], [0.08, 0.05, 0.03, 0.015], [1, .8, .5, .3], bp(noise(0.004), 300, 7000))
    return st(room(nrm(y) * 0.9, 0.6, 0.18))
def spark_tick(): return st(hp(noise(0.02), 3000) * env(0.02, 0.0005, 0.004) * 0.4, R.uniform(-0.5, 0.5))
def wood_tap():
    y = modal(0.25, [520, 1300, 2200], [0.04, 0.02, 0.01], [1, .4, .2], lp(noise(0.004), 4000))
    return st(room(nrm(y) * 0.6, 0.4, 0.12), 0.3)
def neon_buzz(d=0.8):
    t = t_(d); flick = (np.sin(2 * np.pi * 9 * t) + np.sin(2 * np.pi * 23 * t) > 0.3)
    x = (osc(120, d, "saw") * 0.5 + hp(noise(d), 5000) * 0.2) * flick * adsr(d, 0.01, 0.1)
    return st(lp(x, 4000) * 0.25, 0, 0.3)
def power_down():
    d = 0.9; x = osc(glide(400, 40, d, 0.6), d, "saw") * adsr(d, 0.005, 0.3)
    return st(lp(nrm(x), 2000) * 0.4)
def power_up():
    d = 0.7; x = osc(glide(60, 500, d, 1.4), d, "saw") * adsr(d, 0.1, 0.1)
    return st(lp(nrm(x), 2500) * 0.3)
def line_draw():
    d = 0.18; return st(bp(noise(d), 4000, 11000) * env(d, 0.002, 0.05) * 0.35, R.uniform(-0.4, 0.4))


# ======================================================== V20  detective / case file
def camera_shutter():
    c1 = modal(0.08, [2200, 3900], [0.008, 0.005], [1, .5], bp(noise(0.002), 1500, 9000))
    slap = lp(noise(0.05), 2500) * env(0.05, 0.001, 0.012)
    c2 = modal(0.08, [1800, 3300], [0.008, 0.005], [1, .5], bp(noise(0.002), 1500, 9000))
    return st(room(at(0.35, (0, nrm(c1) * 0.6), (0.03, slap * 0.7), (0.11, nrm(c2) * 0.5)), 0.4, 0.12))
def flash_charge():
    d = 0.9; return st(osc(glide(1200, 5200, d, 0.6), d) * adsr(d, 0.05, 0.05) * 0.06)
def type_key(i=0):
    rr = np.random.default_rng(200 + i); f = rr.uniform(1500, 2300)
    y = modal(0.09, [f, f * 1.7, 180], [0.01, 0.006, 0.02], [1, .6, .5], bp(noise(0.002), 1000, 8000))
    return st(nrm(y) * rr.uniform(0.25, 0.4), rr.uniform(-0.3, 0.3))
def type_bell():
    y = modal(1.2, [2637, 2637 * 2.76, 2637 * 5.4], [0.4, 0.18, 0.08], [1, .4, .2])
    return st(room(nrm(y) * 0.35, 0.6, 0.2), 0.5)
def pin_tap():
    y = mix(lp(noise(0.03), 3500) * env(0.03, 0.0005, 0.006), modal(0.06, [3800], [0.01], [0.5]))
    return st(nrm(y) * 0.5, R.uniform(-0.3, 0.3))
def string_twang():
    # Karplus-Strong plucked string
    f = 196; N = int(SR / f); buf = np.random.default_rng(20).uniform(-1, 1, N); out = np.zeros(int(SR * 0.9))
    for i in range(len(out)):
        out[i] = buf[i % N]; buf[i % N] = 0.996 * 0.5 * (buf[i % N] + buf[(i + 1) % N])
    return st(room(nrm(out) * 0.4, 0.5, 0.15), 0.2)
def folder_slap():
    y = mix(lp(noise(0.25), 2000) * env(0.25, 0.001, 0.035), osc(glide(140, 70, 0.2), 0.2) * env(0.2, 0.001, 0.05) * 0.6)
    return st(room(nrm(y) * 0.8, 0.4, 0.12))
def big_stamp():
    y = lp(noise(0.3), 700) * env(0.3, 0.001, 0.04) + osc(glide(95, 50, 0.3), 0.3) * env(0.3, 0.001, 0.09) * 1.2
    return st(room(sat(nrm(y), 1.5), 0.7, 0.18))
def suspense_pluck():  # single low detuned pluck hit (one-shot sting, not music)
    y = osc(73.4, 1.4, "tri") * env(1.4, 0.003, 0.35) + osc(73.4 * 1.5, 1.4, "tri") * env(1.4, 0.003, 0.2) * 0.4
    return st(room(lp(nrm(y), 1500) * 0.5, 1.2, 0.3))
def paper_slide():
    d = 0.35; return st(bp(noise(d), 1500, 7000) * np.sin(np.pi * t_(d) / d) ** 2 * 0.35, np.linspace(0.5, -0.2, int(SR * d)))


LIB = {k: v for k, v in globals().items() if callable(v) and not k.startswith("_") and k not in
       ("t_", "noise", "pink", "bp", "lp", "hp", "peak", "env", "adsr", "nrm", "osc", "glide", "modal", "room", "st", "mix", "cat", "at", "crush", "sat")}
