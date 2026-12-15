"""Procedural cinematic score + SFX for the Pharaoh promo (all times = video seconds)."""
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
DUR = 136.5
N = int(SR * DUR)
rng = np.random.default_rng(7)


def t_(d):
    return np.arange(int(SR * d)) / SR


def env(d, a=0.01, r=None, curve=4.0):
    n = int(SR * d); t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4))
    if r is None:
        e *= np.exp(-curve * t / d)
    else:
        e *= np.clip((d - t) / r, 0, 1)
    return e


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, hi], 'bandpass', fs=SR, output='sos'); return signal.sosfilt(sos, x)


def lp(x, f, order=2):
    sos = signal.butter(order, f, 'lowpass', fs=SR, output='sos'); return signal.sosfilt(sos, x)


def hp(x, f, order=2):
    sos = signal.butter(order, f, 'highpass', fs=SR, output='sos'); return signal.sosfilt(sos, x)


def sweep_noise(d, f0, f1, width=0.6, shape='lin'):
    """Noise through a bandpass whose centre glides f0->f1 (STFT mask)."""
    x = rng.standard_normal(int(SR * d))
    f, tt, Z = signal.stft(x, SR, nperseg=1024)
    p = tt / tt[-1]
    fc = f0 * (f1 / f0) ** p
    lf = np.log(np.maximum(f, 1))[:, None]
    mask = np.exp(-((lf - np.log(fc)[None, :]) ** 2) / (2 * width ** 2))
    _, y = signal.istft(Z * mask, SR, nperseg=1024)
    return y[:len(x)] / (np.abs(y).max() + 1e-9)


def norm(x, peak=1.0):
    return x / (np.abs(x).max() + 1e-9) * peak


def reverb(x, rt=1.6, mix=0.35):
    n = int(SR * rt); ir = rng.standard_normal(n) * np.exp(-6.9 * np.arange(n) / n)
    ir = lp(ir, 6000); w = signal.fftconvolve(x, ir)[:len(x) + n]; w = np.pad(w, (0, len(x) + n - len(w)))
    out = np.zeros(len(x) + n); out[:len(x)] += x * (1 - mix); out += norm(w, np.abs(x).max()) * mix
    return out


# ---------------- SFX library ----------------
def boom(d=2.5, f0=70, f1=28, noise=0.4):
    t = t_(d); ph = 2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * 5)) / SR
    s = np.sin(ph) * env(d, 0.003, curve=3.2)
    n = lp(rng.standard_normal(len(t)), 900) * env(d, 0.002, curve=9) * noise
    return norm(s + n)


def whoosh(d=1.0, f0=300, f1=3000, rev=False):
    x = sweep_noise(d, f0, f1, 0.55); tt = np.linspace(0, 1, len(x))
    e = np.sin(np.pi * tt ** (0.6 if not rev else 1.6)) ** 2
    y = x * e; return norm(y[::-1] if rev else y)


def riser(d=4.0, f0=80, f1=2500):
    x = sweep_noise(d, f0 * 3, f1 * 2, 0.5); t = t_(d)[:len(x)]
    tone = np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** (t / d)) / SR) * 0.35
    e = (t / d) ** 2.2
    return norm((x + tone) * e)


def stone(d=2.6):
    t = t_(d); n = len(t)
    br = np.cumsum(rng.standard_normal(n)); br = hp(br, 30); br = lp(br, 700)
    mod = lp(np.abs(rng.standard_normal(n)), 18) * 6
    grind = norm(br) * np.clip(mod, 0, 1.2)
    cr = np.zeros(n); idx = rng.choice(n, 140, replace=False)
    cr[idx] = rng.uniform(-1, 1, 140); cr = bp(signal.lfilter([1], [1, -0.93], cr), 300, 4500)
    hum = np.sin(2 * np.pi * 110 * t) * 0.25 + np.sin(2 * np.pi * 165 * t) * 0.15
    hum *= (t / d) ** 2
    e = np.minimum(1, t / 0.15) * np.clip((d - t) / 0.5, 0, 1)
    return norm((grind * 0.8 + norm(cr) * 0.6 + hum) * e)


def lens(d=1.4):
    t = t_(d); n = len(t); y = np.zeros(n)
    for k, at in enumerate([0.0, 0.07, 0.16]):
        i = int(at * SR); m = int(0.06 * SR)
        click = hp(rng.standard_normal(m), 2500) * np.exp(-np.arange(m) / (0.004 * SR))
        ring = np.sin(2 * np.pi * (3100 + 400 * k) * np.arange(m) / SR) * np.exp(-np.arange(m) / (0.012 * SR)) * 0.6
        y[i:i + m] += click + ring
    s0 = int(0.3 * SR); st = t[s0:] - 0.3
    servo = np.sin(2 * np.pi * np.cumsum(700 + 500 * np.sin(st * 9)) / SR) * 0.18
    servo *= np.minimum(1, st / 0.05) * np.clip((d - 0.3 - st) / 0.2, 0, 1)
    y[s0:] += bp(servo + 0.05 * rng.standard_normal(len(st)), 400, 3000)
    return norm(y)


def explosion(d=3.5):
    t = t_(d); b = boom(d, 90, 26, 0.2)
    rum = lp(rng.standard_normal(len(t)), 400) * env(d, 0.005, curve=2.2)
    deb = hp(rng.standard_normal(len(t)), 1500) * lp(np.abs(rng.standard_normal(len(t))), 40) * env(d, 0.05, curve=2.5)
    return norm(b + norm(rum) * 0.8 + norm(deb) * 0.25)


def shimmer(d=2.5, n=40, lo=1800, hi=7000):
    t = t_(d); y = np.zeros(len(t))
    for _ in range(n):
        at = rng.uniform(0, d * 0.6); f = rng.uniform(lo, hi); i = int(at * SR)
        m = len(t) - i; tt = np.arange(m) / SR
        y[i:] += np.sin(2 * np.pi * f * tt) * np.exp(-tt / rng.uniform(0.15, 0.6)) * rng.uniform(.3, 1)
    return norm(y * np.minimum(1, t / 0.05))


def fire(d=3.0):
    t = t_(d); w = whoosh(d * 0.6, 150, 1500)
    roar = lp(rng.standard_normal(len(t)), 800) * env(d, 0.05, curve=1.5)
    y = norm(roar) * 0.7; y[:len(w)] += w * 0.9
    return norm(y)


def sizzle(d=6.0):
    t = t_(d); x = hp(rng.standard_normal(len(t)), 3000)
    crack = (rng.random(len(t)) > 0.9993).astype(float); crack = bp(signal.lfilter([1], [1, -.9], crack), 1500, 6000)
    m = 0.5 + 0.5 * lp(np.abs(rng.standard_normal(len(t))), 6) * 4
    return norm((x * np.clip(m, 0, 1.3) * 0.5 + norm(crack) * 0.8) * np.minimum(1, t / 0.2) * np.clip((d - t) / 0.8, 0, 1))


def knife(d=0.7):
    x = sweep_noise(d, 5000, 1800, 0.4); tt = np.linspace(0, 1, len(x))
    return norm(x * np.sin(np.pi * tt) ** 1.5)


def shutter():
    y = np.zeros(int(0.25 * SR))
    for at, f in [(0, 1), (0.09, .7)]:
        i = int(at * SR); m = int(0.05 * SR)
        y[i:i + m] += f * bp(rng.standard_normal(m), 1200, 7000) * np.exp(-np.arange(m) / (0.006 * SR))
    return norm(y)


def pour(d=2.4):
    t = t_(d); x = rng.standard_normal(len(t))
    g = 900 + 500 * np.sin(2 * np.pi * 7 * t) * lp(rng.standard_normal(len(t)), 4) * 3
    y = sweep_noise(d, 1100, 700, 0.3) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 11 * t)))
    return norm(y * np.minimum(1, t / 0.1) * np.clip((d - t) / 0.5, 0, 1))


def clinks(d=1.5, k=5):
    return shimmer(d, k, 2500, 5200)


def splash(d=2.0):
    t = t_(d); b = bp(rng.standard_normal(len(t)), 300, 6000) * env(d, 0.003, curve=6)
    drops = shimmer(d, 30, 900, 3500) * 0.5
    return norm(b + drops)


def strobe():
    t = t_(0.5); whine = np.sin(2 * np.pi * np.cumsum(3000 + 6000 * t) / SR) * 0.15 * (t / 0.5)
    pop = np.zeros(len(t)); m = int(0.08 * SR)
    pop[-m:] = hp(rng.standard_normal(m), 800) * np.exp(-np.arange(m) / (0.01 * SR))
    return norm(whine + pop)


def drone_fly(d=3.5):
    t = t_(d); c = d / 2
    dop = 1 + 0.12 * np.tanh((c - t) * 2.5)
    buzz = signal.sawtooth(2 * np.pi * np.cumsum(190 * dop) / SR) + 0.5 * signal.sawtooth(2 * np.pi * np.cumsum(287 * dop) / SR)
    a = 1 / (1 + ((t - c) * 2.2) ** 2)
    return norm(lp(buzz, 3500) * a + whoosh(d, 400, 2500) * 0.5)


def wind(d):
    t = t_(d); x = sweep_noise(d, 400, 600, 0.9)
    m = 0.6 + 0.4 * np.sin(2 * np.pi * 0.15 * t + 1) * np.sin(2 * np.pi * 0.07 * t)
    return norm(x * m)


def glitch(d=0.6):
    y = np.zeros(int(d * SR)); i = 0
    while i < len(y):
        m = int(rng.uniform(0.01, 0.05) * SR); f = rng.choice([220, 440, 880, 1760, 3520])
        y[i:i + m] = signal.square(2 * np.pi * f * np.arange(len(y[i:i + m])) / SR) * rng.uniform(.2, 1) * (rng.random() > .25)
        i += m
    return norm(lp(y, 6000) * np.linspace(1, .3, len(y)))


def keys(d=4.0, k=16):
    y = np.zeros(int(d * SR))
    for _ in range(k):
        i = int(rng.uniform(0, d - 0.05) * SR); m = int(0.03 * SR)
        y[i:i + m] += bp(rng.standard_normal(m), 1500, 6000) * np.exp(-np.arange(m) / (0.003 * SR)) * rng.uniform(.4, 1)
    return norm(y)


def taiko(d=2.5, f=62):
    t = t_(d); ph = 2 * np.pi * np.cumsum(f * (1 + 0.6 * np.exp(-t * 30))) / SR
    body = np.sin(ph) * np.exp(-t * 2.8) + 0.3 * np.sin(2.3 * ph) * np.exp(-t * 7)
    slap = lp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 40) * 0.5
    return norm(body + slap)


# ---------------- music ----------------
BPM = 92.0; BEAT = 60 / BPM; BAR = 4 * BEAT
D2 = 73.42


def saw_pad(freqs, d, cutoff=1400, det=0.006, vib=4.5):
    t = t_(d); y = np.zeros(len(t))
    for f in freqs:
        for dd in (-det, 0, det):
            y += signal.sawtooth(2 * np.pi * f * (1 + dd) * t + 0.002 * np.sin(2 * np.pi * vib * t) * f)
    return lp(y, cutoff, 3)


def choir(freqs, d):
    t = t_(d); src = np.zeros(len(t))
    for f in freqs:
        for dd in (-0.004, 0.0, 0.005):
            src += signal.sawtooth(2 * np.pi * f * (1 + dd) * t + 0.003 * f * np.sin(2 * np.pi * 5 * t))
    y = bp(src, 600, 850) * 1.0 + bp(src, 1050, 1350) * 0.6 + bp(src, 2400, 2800) * 0.25
    return y


def place(buf, x, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf): return
    x = x[:len(buf) - i]; buf[i:i + len(x)] += x * g


def build_music():
    L = np.zeros(N); R = np.zeros(N)

    def add(x, at, g=1, pan=0.0):
        place(L, x, at, g * (1 - max(0, pan))); place(R, x, at, g * (1 + min(0, pan)))
    # chords (Hijaz on D): D-F#-A, Eb-G-Bb, D-F#-A, C-Eb-G(ish)
    H = lambda s: D2 * 2 ** (s / 12)
    prog = [[0, 4, 7], [1, 5, 8], [0, 4, 7], [-2, 1, 5]]
    # 1) drone whole piece with sections
    dr = saw_pad([D2 / 2, D2], DUR, 260, 0.004)
    dr *= np.interp(np.arange(N) / SR, [0, 3, 125.7, 131, 136.5], [0.2, 0.55, 0.55, 0.8, 0])
    add(norm(dr) * 0.35, 0)
    # 2) pad chords from 13.5
    t0 = 13.5; k = 0
    while t0 < 140:
        d = BAR * 2; ch = prog[k % 4]
        p = saw_pad([H(s + 12) for s in ch], d + 0.6, 1600)
        e = np.minimum(1, t_(d + .6) / 0.5) * np.clip((d + .6 - t_(d + .6)) / 0.6, 0, 1)
        g = 0.16 if not (94.6 <= t0 < 105.2) else 0.1
        add(norm(p * e) * g, t0, pan=-0.2); add(norm(p * e) * g, t0 + 0.012, pan=0.2)
        t0 += d; k += 1
    # 3) choir swells at majestic + finale
    for at, d, ch in [(13.4, 8.6, [0, 7, 12]), (116.5, 9.2, [0, 4, 7, 12]), (125.6, 10.8, [0, 7, 12, 16])]:
        c = choir([H(s) for s in ch], d); tt = t_(d)
        e = np.minimum(1, tt / 1.2) * np.clip((d - tt) / 2.0, 0, 1)
        add(norm(reverb(c * e, 2.2, .45)) * 0.22, at)
    # 4) percussion
    tk = taiko(2.2, 58); dum = taiko(0.6, 95) * 0.8
    tek = None

    def tekf():
        m = int(0.12 * SR); return norm(bp(rng.standard_normal(m), 2500, 7000) * np.exp(-np.arange(m) / (0.012 * SR)))
    # majestic: taiko on beat 1 & 3
    b = 13.5
    while b < 34.6:
        add(tk, b, 0.55); add(tk * .6, b + 2 * BEAT, 0.45); b += BAR
    # driving maqsum 34.6-94.6 and 105.2-116.5 (darbuka) + toms
    def maqsum(start, end, g=1.0):
        b = start
        while b < end - 0.05:
            pat = [(0, 'D'), (1, 'T'), (1.5, 'T'), (2.5, 'D'), (3, 'T')]
            for off, kind in pat:
                at = b + off * BEAT
                if at >= end: break
                if kind == 'D': add(dum, at, 0.55 * g)
                else: add(tekf(), at, 0.22 * g, pan=rng.uniform(-.4, .4))
            add(tk, b, 0.35 * g)
            # 8th note bass ostinato D D Eb D
            for j, s in enumerate([0, 0, 1, 0, 0, 0, 1, -2]):
                at = b + j * BEAT / 2
                if at >= end: break
                bt = t_(BEAT / 2 * 0.9); bs = signal.sawtooth(2 * np.pi * H(s - 12) * bt)
                add(lp(bs, 380) * np.exp(-bt * 6) * 0.22 * g, at)
            b += BAR
    maqsum(34.6, 64.5); maqsum(70.4, 88.5, 1.0); maqsum(105.2, 116.4, 1.1)
    # lighter during collages & editing: shakers / ticks
    for s, e in [(64.5, 70.4), (88.5, 94.6), (94.6, 105.2)]:
        b = s
        while b < e:
            add(tekf(), b, 0.12, pan=0.3); add(dum, b, 0.3 if (b - s) % BAR < 0.01 else 0.0); b += BEAT / 2
    # synth pulse 105-116.5
    pt = 105.2
    while pt < 116.4:
        bt = t_(BEAT / 4 * 0.8); add(lp(signal.square(2 * np.pi * H(-12) * bt), 900) * np.exp(-bt * 12) * 0.12, pt); pt += BEAT / 4
    # heroic 116.5-125.7 big toms every beat building
    b = 116.5
    while b < 125.6:
        add(tk, b, 0.4 + 0.3 * (b - 116.5) / 9); b += BEAT
    # finale hits
    for at in [125.7, 130.45]:
        add(taiko(3.5, 48), at, 0.9)
    m = np.stack([L, R], 1); m = np.tanh(m * 1.2)
    return m / np.abs(m).max() * 0.9


def build_sfx():
    L = np.zeros(N); R = np.zeros(N)

    def add(x, at, g=1.0, pan=0.0):
        place(L, x, at, g * (1 - max(0, pan))); place(R, x, at, g * (1 + min(0, pan)))
    # ambience
    add(wind(9.0) * np.clip((9 - t_(9.0)) / 2, 0, 1), 0, 0.25)
    add(wind(12.6), 22.0, 0.12)                        # temple air
    add(wind(9.2), 116.5, 0.2)                         # hero walk desert
    add(sizzle(10.0), 46.2, 0.18)
    # hook
    add(boom(3.0, 60, 25), 0.0, 0.7)
    add(whoosh(1.6, 200, 1800), 1.6, 0.35)             # pyramids reveal through sand
    add(whoosh(0.9, 2500, 300), 4.4, 0.4)              # cut to sphinx
    add(riser(4.0), 8.5, 0.35)
    add(stone(2.6), 10.1, 0.85)                        # eye opening (S1 1.4-4.0)
    add(lens(), 11.7, 0.9)                             # lens iris click (S1 3.0)
    add(explosion(3.6), 13.15, 1.0)                    # sand explosion (S1 4.5)
    add(whoosh(2.8, 150, 2500), 13.6, 0.4)             # sand vortex forms mask
    add(riser(2.2, 120, 2000) * 0.7, 17.3, 0.35)       # sand starts swirling up
    add(whoosh(2.0, 200, 2200), 17.5, 0.45)            # sand grains fly into logo
    add(sizzle(2.0) * 0.5, 17.6, 0.25)                 # fine sand hiss
    add(boom(1.8, 80, 40, 0.1), 19.55, 0.55)           # logo locks in
    add(shimmer(2.5, 45), 19.55, 0.4)
    add(shimmer(1.2, 20, 3000, 9000), 19.9, 0.3)       # shine sweep
    add(whoosh(1.0, 2500, 400), 21.3, 0.5)             # logo blows away as sand
    add(sizzle(1.0) * 0.5, 21.35, 0.3)
    # hieroglyph
    add(whoosh(0.8, 3000, 300), 21.8, 0.45)
    add(stone(3.0) * 0.6, 23.0, 0.35)                  # light sweeps, wall grinds
    add(shimmer(2.5, 30, 1500, 5000), 26.0, 0.2)       # carvings glow
    add(whoosh(1.4, 200, 3000), 31.0, 0.45)            # push-in to lens
    add(lens() * 0.7, 33.2, 0.5)
    # crew + gear words
    add(boom(1.5, 90, 45, 0.15), 34.6, 0.5)
    for at in [36.1, 37.5, 38.6, 39.5, 40.1]:
        add(shutter(), at, 0.55, pan=rng.uniform(-.3, .3))
    add(drone_fly(3.2), 40.6, 0.35)                    # drone lifts (S4 ~7s)
    # restaurant
    add(fire(3.0), 46.2, 0.75)                         # flame burst
    add(knife(), 49.6, 0.5); add(knife(), 50.9, 0.45); add(knife(), 52.0, 0.4)
    add(whoosh(0.6, 2000, 400), 53.1, 0.3)             # plating reveal
    add(boom(1.0, 100, 50, 0.3), 56.2, 0.5)            # burger punch-in
    add(whoosh(0.7, 2500, 500), 59.3, 0.35)
    add(pour(2.4), 59.5, 0.4)                           # latte
    add(clinks(1.5, 6), 62.1, 0.45)                     # iced coffee
    # living photos + montage 1 + grid 1
    add(steam := whoosh(1.2, 1500, 300), 56.2, 0.35)
    for at in [59.4, 62.0, 64.5, 65.3, 66.3]: add(whoosh(0.5, 3000, 600), at - 0.15, 0.4); add(shutter(), at, 0.45)
    for i in range(6): add(whoosh(0.35, 1500, 4000) * .7, 67.65 + i * 0.09, 0.25, pan=(-.4 if i % 2 else .4))
    add(boom(1.2, 90, 45, 0.1), 67.6, 0.45); add(shimmer(1.8, 25), 68.1, 0.3)
    # product
    add(whoosh(0.8, 2500, 300), 70.3, 0.4)
    add(strobe(), 70.9, 0.6)                            # strobe pop at S7 1.0
    add(splash(2.0), 73.3, 0.7)                         # splash at S7 3.0
    add(shimmer(2.0, 30), 73.6, 0.3)
    add(shutter(), 76.4, 0.4)
    # showroom drone
    add(drone_fly(4.0), 78.9, 0.55); add(drone_fly(3.0), 83.5, 0.3)
    # montage 2 + grid 2
    for at in [88.5, 89.25, 90.0, 90.55, 91.1, 91.65]: add(whoosh(0.45, 3000, 600), at - 0.12, 0.38); add(shutter(), at, 0.45)
    for i in range(6): add(whoosh(0.35, 1500, 4000) * .7, 92.25 + i * 0.09, 0.25, pan=(-.4 if i % 2 else .4))
    add(boom(1.2, 90, 45, 0.1), 92.2, 0.45); add(shimmer(1.8, 25), 92.7, 0.3)
    # editing
    add(whoosh(0.8, 3000, 300), 94.5, 0.4)
    add(keys(9.0, 30), 95.0, 0.35)
    add(shimmer(1.5, 20, 1200, 4000), 99.0, 0.2)        # grade turns gold
    # social
    add(riser(3.5, 60, 1500) * 0.8, 105.2, 0.45)        # phone rises from sand
    add(stone(2.5) * 0.5, 106.0, 0.3)
    add(glitch(0.7), 110.85, 0.35)
    add(glitch(0.5), 112.55, 0.25)
    add(shimmer(3.5, 45), 112.7, 0.4)                    # icons orbit
    # hero walk
    add(taiko(3.0, 52), 116.5, 0.6)
    add(riser(3.0, 100, 3000), 120.6, 0.3)
    add(whoosh(1.2, 300, 4000), 123.0, 0.35)             # flare fills frame
    add(boom(2.5, 70, 30, 0.2), 124.0, 0.4)
    # end card
    add(shimmer(3.0, 50), 125.7, 0.45); add(boom(2.2, 75, 32, 0.1), 125.7, 0.6)
    for i in range(4): add(shutter() * .6, 127.1 + i * .25, 0.3)
    add(boom(1.0, 120, 60, 0.3), 128.3, 0.35)
    add(shimmer(3.0, 50), 130.45, 0.4)
    s = np.stack([L, R], 1)
    return s / np.abs(s).max() * 0.95


if __name__ == '__main__':
    wavfile.write('music.wav', SR, (build_music() * 32767).astype(np.int16))
    wavfile.write('sfx.wav', SR, (build_sfx() * 32767).astype(np.int16))
    print('ok')
