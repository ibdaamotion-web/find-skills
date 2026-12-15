# Build the soundtrack: VO placement + designed SFX + procedural temp score + ducking.
# Output: edit/out/mix.wav (pre-loudnorm), stems in edit/out/stems/
import numpy as np, subprocess, os, sys, json
from scipy.signal import butter, sosfilt
sys.path.insert(0, os.path.dirname(__file__))
from edl import *

SR = 48000; OUT = f"{P}/edit/out"; STEM = f"{OUT}/stems"; os.makedirs(STEM, exist_ok=True)
items, vos, ovs, TOTAL = timeline()
L = int((TOTAL + 1.0) * SR)
R = np.random.default_rng(7)
start = {src: t - (o.get('ss', 0) if k == 'mg' else 0) for t, k, src, d, o in items}  # MG cues use the MG's own clock
ovstart = {n: t for n, t in ovs}
def at(name, off=0.0):
    b = start.get(name, ovstart.get(name))
    return None if b is None else b + off

# ---------------- dsp helpers ----------------
def t_(d): return np.arange(int(d * SR)) / SR
def env(d, a=0.005, r=None, curve=4.0):
    n = int(d * SR); e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    tail = np.linspace(0, 1, n - na); e[na:] = np.exp(-curve * tail) if r is None else e[na:]
    return e
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, f1, f2, o=2): return sosfilt(butter(o, [f1, f2], 'band', fs=SR, output='sos'), x)
def noise(d): return R.standard_normal(int(d * SR))
def norm(x, peak=1.0): m = np.max(np.abs(x)) + 1e-9; return x / m * peak
def sweep_noise(d, f0, f1, q=0.35):  # band-passed noise with moving centre (block-wise)
    n = int(d * SR); out = np.zeros(n); blk = 1024; src = noise(d + 0.1)
    for i in range(0, n, blk):
        p = i / n; f = f0 * (f1 / f0) ** p; lo, hi = max(30, f * (1 - q)), min(SR / 2 - 100, f * (1 + q))
        seg = bp(src[i:i + blk + 512], lo, hi)[:min(blk, n - i)]; out[i:i + len(seg)] = seg
    return out

# ---------------- SFX library ----------------
def whoosh(d=1.2, up=True):
    x = sweep_noise(d, 300 if up else 3000, 3000 if up else 300)
    e = np.sin(np.pi * np.linspace(0, 1, len(x))) ** 1.5; return norm(x * e, .8)
def boom(d=2.5):
    t = t_(d); f = 35 + 85 * np.exp(-t * 9); ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t * 2.2); crack = lp(noise(d), 2500) * np.exp(-t * 14) * .6
    debris = bp(noise(d), 1500, 7000) * np.exp(-t * 3) * (R.random(len(t)) > .985) * 3
    return norm(np.tanh(1.8 * (body + crack)) + debris * .4, .95)
def shimmer(d=1.6, n=40):
    t = t_(d); x = np.zeros(len(t))
    for _ in range(n):
        s = int(R.random() * .6 * len(t)); f = 2500 + R.random() * 6000; dd = len(t) - s
        x[s:] += np.sin(2 * np.pi * f * t[:dd]) * np.exp(-t[:dd] * (6 + R.random() * 8)) * R.random()
    bell = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in [(1318, 3), (1975, 4), (2637, 5)]) * .5
    return norm(x + bell, .6)
def gong(d=5.0, f0=82):
    t = t_(d); x = sum(a * np.sin(2 * np.pi * f0 * r * t + R.random() * 6) * np.exp(-t * k)
                     for r, a, k in [(1, 1, .6), (1.48, .7, .8), (2.0, .5, 1.0), (2.76, .45, 1.3), (3.43, .3, 1.6), (4.1, .25, 2), (5.3, .15, 2.6)])
    x *= 1 + .15 * np.sin(2 * np.pi * 3.1 * t); x[:int(.01 * SR)] *= np.linspace(0, 1, int(.01 * SR))
    return norm(x + lp(noise(d), 4000) * np.exp(-t * 18) * .3, .8)
def drum(d=1.0, f0=70, f1=180, k=5):
    t = t_(d); f = f0 + (f1 - f0) * np.exp(-t * 30); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * k)
    return norm(np.tanh(2 * x) + lp(noise(d), 3000) * np.exp(-t * 60) * .5, .95)
def tek(d=.12):
    t = t_(d); return norm(hp(noise(d), 2500) * np.exp(-t * 45) + np.sin(2 * np.pi * 950 * t) * np.exp(-t * 60) * .5, .5)
def riser(d=2.0):
    t = t_(d); f = 80 * (8 ** (t / d)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * .3 + sweep_noise(d, 400, 6000) * .7
    return norm(x * (t / d) ** 2, .7)
def clicks(d=1.0, n=10, f=3500):
    x = np.zeros(int(d * SR))
    for i in range(n):
        s = int(i / n * len(x)); c = bp(noise(.03), f * .6, f * 1.4) * np.exp(-t_(.03) * 120)
        x[s:s + len(c)] += c[:len(x) - s]
    return norm(x, .5)
def metal_mech(d=1.8):
    x = clicks(d, 9, 2800) * 1.0; t = t_(d)
    ring = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 2.5) for f in [1780, 2390, 3120]) * .25
    slide = sweep_noise(d, 800, 2500) * np.sin(np.pi * np.linspace(0, 1, len(t))) * .6
    return norm(x + ring + slide, .7)
def flaps(d=2.0, rate=2.5):
    t = t_(d); a = np.maximum(0, np.sin(2 * np.pi * rate * t)) ** 3; return norm(lp(noise(d), 900) * a, .7)
def engine(d=2.0, f0=45, f1=140):
    t = t_(d); f = f0 + (f1 - f0) * np.minimum(1, t / (d * .6)) ** 1.5; ph = 2 * np.pi * np.cumsum(f) / SR
    saw = sum(np.sin(k * ph) / k for k in range(1, 12)); x = np.tanh(2.5 * saw) + lp(noise(d), 1500) * .3
    return norm(lp(x, 2500) * env(d, .05, curve=1.2), .8)
def horns(d=6.0):
    x = np.zeros(int(d * SR))
    for _ in range(9):
        s = int(R.random() * (d - .6) * SR); hd = .15 + R.random() * .5; f = 330 + R.random() * 200; tt = t_(hd)
        h = np.sign(np.sin(2 * np.pi * f * tt)) + np.sign(np.sin(2 * np.pi * f * 1.26 * tt))
        h = lp(h, 2200) * env(hd, .01, curve=.6) * (.4 + .6 * R.random()); x[s:s + len(h)] += h[:len(x) - s]
    amb = lp(noise(d), 600) * .25
    return norm(x + amb, .6)
def tick_accel(d=10.0):
    x = np.zeros(int(d * SR)); tt = 0.0; gap = .5
    while tt < d - .05:
        c = bp(noise(.02), 2000, 6000) * np.exp(-t_(.02) * 200); s = int(tt * SR); x[s:s + len(c)] += c[:len(x) - s]
        tt += gap; gap = max(.12, gap * .965)
    return norm(x, .45)
def chime(f=1046):
    t = t_(.5); return norm(np.sin(2 * np.pi * f * t) * np.exp(-t * 10) + np.sin(2 * np.pi * f * 1.5 * t) * np.exp(-t * 14) * .5, .45)
def pop():
    t = t_(.12); f = 500 + 900 * np.exp(-t * 40); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 35), .5)
def beeps():
    x = np.zeros(int(.9 * SR))
    for i in range(3):
        b = np.sign(np.sin(2 * np.pi * 2800 * t_(.09))) * .3; s = int(i * .25 * SR); x[s:s + len(b)] += lp(b, 5000)
    return x
def doorbell():
    t = t_(1.6); a = np.sin(2 * np.pi * 659 * t) * np.exp(-t * 2.5); b = np.zeros(len(t)); s = int(.55 * SR)
    b[s:] = np.sin(2 * np.pi * 523 * t[:len(t) - s]) * np.exp(-t[:len(t) - s] * 2.5); return norm(a + b, .5)
def latch(): return norm(bp(noise(.06), 1200, 5000) * np.exp(-t_(.06) * 90), .6)
def rumble(d=2.5):
    t = t_(d); return norm(lp(noise(d), 180) * np.sin(np.pi * np.linspace(0, 1, len(t))) + bp(noise(d), 300, 900) * .25 * (R.random(len(t)) > .7), .8)
def wind(d=4.0): return norm(sweep_noise(d, 400, 900, .6) * np.sin(np.pi * np.linspace(0, 1, int(d * SR))), .5)
def fridge(d=2.0):
    t = t_(d); return norm(latch() if False else np.concatenate([latch(), np.zeros(int(d * SR) - len(latch()))]) + np.sin(2 * np.pi * 50 * t) * .08 + lp(noise(d), 300) * .05, .5)

# ---------------- place helpers ----------------
sfx = np.zeros((L, 2))
def place(buf, x, t, gain_db=0.0, pan=0.0):
    if t is None: return
    s = int(t * SR); x = x * 10 ** (gain_db / 20)
    if s >= L: return
    n = min(len(x), L - s); lg, rg = np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)
    buf[s:s + n, 0] += x[:n] * lg * 1.41; buf[s:s + n, 1] += x[:n] * rg * 1.41

# ---------------- SFX cue sheet ----------------
c = place
c(sfx, boom(3.0), at("V01b_burst", 0.02), 0)
c(sfx, horns(4.0), at("V01b_burst"), -14)
c(sfx, engine(1.3, 90, 160), at("V01b_burst"), -9)
c(sfx, whoosh(1.0), at("V01b_burst", 0.9), -7)
c(sfx, metal_mech(1.4), at("V02a_wings_takeoff"), -5)
c(sfx, flaps(3.0, 2.2), at("V02a_wings_takeoff", 1.0), -9)
c(sfx, whoosh(2.2), at("V02a_wings_takeoff", 1.6), -6, -.3)
c(sfx, wind(4.5), at("V02b_flight_over_jam"), -12)
c(sfx, whoosh(1.0, False), at("V02b_flight_over_jam", 0.4), -9, .4)
c(sfx, whoosh(1.0), at("MG1_nemes_transition", 0.1), -6)
c(sfx, shimmer(1.2), at("MG1_nemes_transition", 0.8), -10)
c(sfx, tick_accel(at("MG3_logo_reveal") - at("V03a_hungry")), at("V03a_hungry"), -12)
c(sfx, fridge(1.8), at("V03b_fridge", 0.05), -8)
for k in range(3): c(sfx, pop(), at("MG2_split_frame", 0.15 + .18 * k), -8)
c(sfx, drum(1.2, 60, 160, 4), at("MG2_split_frame", 2.3), -7)
c(sfx, rumble(2.4), at("MG3_logo_reveal", 1.0), -6)
c(sfx, boom(3.0), at("MG3_logo_reveal", 1.2), -5)
c(sfx, shimmer(1.8), at("MG3_logo_reveal", 3.1), -8)
c(sfx, gong(6.0), at("MG3_logo_reveal", 3.2), -9)
c(sfx, shimmer(1.0), at("MG3_logo_reveal", 4.9), -14)
c(sfx, whoosh(1.0), at("V05a_hero_walk", -0.3), -12)
c(sfx, whoosh(.8, False), at("V06c_mask_side", -0.2), -11)
for k, tt in enumerate([0.9, 2.3, 3.0]): c(sfx, chime(1046 if k == 0 else 880), at("MG4_phone_order", tt), -10)
c(sfx, clicks(.8, 6, 3000), at("MG4_phone_order", 1.4), -16)
c(sfx, pop(), at("MG4_phone_order", 3.6), -7)
c(sfx, clicks(1.0, 11, 4200), at("MG4_phone_order", 4.0), -15)
c(sfx, chime(1318), at("V06a_phone_notify", 0.2), -9)
c(sfx, engine(2.6, 50, 160), at("V06b_ride_off", 0.1), -8)
for name in ["MG5a_title_food", "MG5b_title_market_veg", "MG5c_title_supermarket"]:
    c(sfx, drum(1.0, 65, 200, 5), at(name), -4); c(sfx, whoosh(.7), at(name, -0.2), -10); c(sfx, shimmer(.9, 15), at(name, .55), -14)
    c(sfx, whoosh(.8, False), at(name, 2.0), -12)
for s_ in ["I1", "I2", "I3", "I4", "I5", "I6"]: c(sfx, whoosh(.45), at(s_, -0.15), -13)
c(sfx, latch(), at("V07b_box_close", 2.7), -5)
c(sfx, beeps(), at("V09a_supermarket", 1.0), -12)
for k in range(5): c(sfx, pop(), at("I7", .3 + .5 * k), -11, (k - 2) * .2)
c(sfx, wind(4.5), at("V10_nile"), -11); c(sfx, whoosh(1.6), at("V10_nile", .4), -10)
c(sfx, chime(1568), at("MG6_coverage_map", 1.8), -11, -.4); c(sfx, chime(1568), at("MG6_coverage_map", 2.25), -11, .4)
c(sfx, whoosh(1.2), at("MG6_coverage_map", 2.8), -14)
for k in range(8): c(sfx, pop(), at("MG6_coverage_map", 3.6 + .12 * k), -16, R.uniform(-.6, .6))
c(sfx, engine(2.0, 70, 150), at("V11_market_ride"), -11); c(sfx, whoosh(.9, False), at("V11_market_ride", .8), -8, .5)
c(sfx, whoosh(.9), at("V11_market_ride_alt", .3), -10, -.5)
c(sfx, shimmer(1.0, 15), at("BADGE_fast_delivery", .7), -13); c(sfx, shimmer(1.0, 15), at("BADGE_safe_order", .7), -13)
c(sfx, latch(), at("V12_box_open", .15), -6)
c(sfx, doorbell(), at("V13a_door", .05), -9)
c(sfx, flaps(2.9, 1.6), at("V14_balcony"), -13); c(sfx, shimmer(1.2), at("V14_balcony", 1.2), -13)
c(sfx, whoosh(2.0), at("V15b_flyaway", .2), -6); c(sfx, flaps(2.0, 2.4), at("V15b_flyaway", .1), -10)
c(sfx, shimmer(2.0), at("V16_endcard_bg", .3), -10); c(sfx, whoosh(2.4), at("V16_endcard_bg", .2), -10)
c(sfx, shimmer(1.4), at("MG7_end_card", 1.1), -9)
for tt in [1.6, 2.1]: c(sfx, pop(), at("MG7_end_card", tt), -9)
c(sfx, clicks(.8, 11, 4200), at("MG7_end_card", 2.2), -15)
c(sfx, boom(2.5), at("MG7_end_card", 2.9), -8); c(sfx, gong(7.0, 73), at("MG7_end_card", 3.0), -8)

# ---------------- temp score (D hijaz, 100 BPM) ----------------
BPM = 100; B = 60 / BPM
HIJAZ = [62, 63, 66, 67, 69, 70, 72, 74]  # D Eb F# G A Bb C D (midi)
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def pluck(f, d=1.0):  # Karplus-Strong (oud/qanun-ish)
    n = int(d * SR); p = int(SR / f); buf = R.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n): out[i] = buf[i % p]; buf[i % p] = .5 * (buf[i % p] + buf[(i + 1) % p]) * .996
    return out * np.exp(-t_(d) * 1.5)
PL = {}
def pl(m, d=1.0):
    if (m, d) not in PL: PL[(m, d)] = pluck(mtof(m), d)
    return PL[(m, d)]
def pad(d, notes, cutoff=1200):
    t = t_(d); x = sum(np.sin(2 * np.pi * mtof(m) * (1 + det) * t + R.random() * 6) * .3 + (2 * ((mtof(m) * (1 + det) * t) % 1) - 1) * .15
                     for m in notes for det in (-.003, .003))
    return lp(x, cutoff) * np.minimum(1, t / 1.5) * np.minimum(1, (d - t) / 1.0)

mus = np.zeros((L, 2))
T = lambda n: at(n)
sec = {"hook": (0, T("V03a_hungry")), "problem": (T("V03a_hungry"), T("MG3_logo_reveal") + 1.2),
       "brand": (T("MG3_logo_reveal") + 1.2, T("MG4_phone_order")), "groove": (T("MG4_phone_order"), T("V10_nile")),
       "build": (T("V10_nile"), T("V13a_door")), "peak": (T("V13a_door"), T("MG7_end_card") + 2.9), "end": (T("MG7_end_card") + 2.9, TOTAL)}
K, DO, TK = drum(1.0, 50, 140, 4), drum(.4, 85, 130, 9), tek()
# drones & pads
s0, s1 = sec["hook"]; place(mus, norm(lp(pad(s1 - s0 + 1, [38, 45], 400), 300), .5), s0, -6)
s0, s1 = sec["problem"]; place(mus, norm(pad(s1 - s0, [38, 39, 45], 700), .5), s0, -9)
for nm in ["brand", "groove", "build", "peak"]:
    s0, s1 = sec[nm]; place(mus, norm(pad(s1 - s0 + .5, [50, 57, 62, 66] if nm != "peak" else [50, 57, 62, 66, 69], 1500 if nm != "build" else 2200), .5), s0, -12)
s0, s1 = sec["end"]; place(mus, norm(pad(s1 - s0 + 1, [38, 50, 57, 62], 1000), .5), s0, -8)
# hook: taiko on every cut
for t, k, src, d, o in items:
    if t < sec["hook"][1]: place(mus, K, t, -4)
# problem: soft heartbeat doum each beat
tt = sec["problem"][0]
while tt < sec["problem"][1] - .2: place(mus, DO, tt, -14); place(mus, DO, tt + .22, -18); tt += B * 2
# groove: maqsum (D T _ T D _ T _) + taiko on 1, pluck melody
PHR = [[0, 1, 2, 1, 0, -1, 0, 0], [2, 3, 4, 3, 2, 1, 2, 2], [4, 5, 4, 3, 2, 1, 0, 1], [0, 2, 4, 7, 4, 2, 1, 0]]
for nm in ["brand", "groove", "build", "peak"]:
    s0, s1 = sec[nm]; bar = 0; tt = s0
    while tt < s1 - .05:
        e = B / 2
        for pos, typ in [(0, "D"), (1, "T"), (3, "T"), (4, "D"), (6, "T")]:
            place(mus, DO if typ == "D" else TK, tt + pos * e, -9 if typ == "D" else -13, .2 if typ == "T" else 0)
        if nm in ("build", "peak"):
            for pos in [2, 5, 7]: place(mus, TK, tt + pos * e, -18, -.2)
        place(mus, K, tt, -7)
        if nm == "peak": place(mus, K, tt + 2 * B, -9)
        ph = PHR[bar % 4]; octv = 12 if nm == "peak" else 0
        for i, deg in enumerate(ph):
            m = HIJAZ[deg % 8] + (12 if deg >= 8 else 0) + (-12 if deg < 0 else 0) + octv - 12
            place(mus, pl(m, .9), tt + i * e, -11 if nm != "brand" else -13, (i % 2 - .5) * .4)
        tt += 4 * B; bar += 1
# big hits
place(mus, K, sec["brand"][0], 0); place(mus, gong(6.0, 73), sec["end"][0], -6)
place(mus, riser(2.5), sec["peak"][0] - 2.5, -12)

# ---------------- VO ----------------
vo_src = f"{OUT}/vo_proc.wav"
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{P}/audio/vo3_full.wav", "-af",
                "highpass=f=80,lowpass=f=14000,acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=4,aresample=48000",
                "-ac", "1", vo_src], check=True)
v = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", vo_src, "-f", "f32le", "-"], capture_output=True).stdout
v = np.frombuffer(v, np.float32).astype(np.float64)
vo = np.zeros((L, 2))
for s, e, tl, lab in vos:
    x = v[int(s * SR):int(e * SR)].copy(); f = int(.015 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    place(vo, x / 1.41, tl, 0)
# ---------------- ducking & mix ----------------
lvl = np.abs(vo[:, 0]); w = int(.08 * SR)
envv = np.convolve(lvl, np.ones(w) / w, 'same'); envv = np.minimum(1, envv / (np.percentile(envv[envv > 1e-4], 60) + 1e-9))
# smooth release
rel = int(.35 * SR); envs = np.convolve(envv, np.ones(rel) / rel, 'same'); envs = np.maximum(envv * .0, envs); envs = np.clip(envs * 1.3, 0, 1)
mus_g = 10 ** ((-12 * envs) / 20)[:, None]; sfx_g = 10 ** ((-5 * envs) / 20)[:, None]
music = norm(mus, .5) * mus_g; fx = norm(sfx, .7) * sfx_g; voice = norm(vo, .9)
mix = voice * 1.0 + music * 1.5 + fx * .7
mix = np.tanh(mix * 1.1) / 1.1
def wav(name, x):
    p = f"{STEM}/{name}_v3.wav" if name != "mix" else f"{OUT}/mix_v3.wav"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", p],
                   input=x.astype(np.float32).tobytes(), check=True)
wav("vo", voice); wav("music_temp", music); wav("sfx", fx); wav("mix", mix)
print("audio done", round(TOTAL, 2))
