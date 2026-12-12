# v5 mix: VO on top + a very quiet energetic music bed + a VARIED sound-design palette (stereo).
# Every transition has its own family of sound; nothing repeats back-to-back.
import numpy as np, subprocess, wave
SR = 48000; DUR = 42.0; N = int(SR * DUR); rng = np.random.default_rng(11)
TAU = 2 * np.pi

def load(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(r, np.int16).astype(np.float32) / 32768

vo = np.zeros(N); v = load('../audio/vo2.mp3'); vo[:len(v)] = v[:N]
sfx = np.zeros((2, N)); mus = np.zeros((2, N))

def _put(buf, x, t, g=1.0, pan=0.0):
    """x mono or (2,n); pan -1..1 scalar or array (moving pan)."""
    i = int(t * SR)
    if i >= N: return
    if x.ndim == 1:
        n = min(len(x), N - i); x = x[:n]
        pa = pan[:n] if isinstance(pan, np.ndarray) else pan
        a = (pa + 1) * np.pi / 4
        buf[0, i:i + n] += x * np.cos(a) * g; buf[1, i:i + n] += x * np.sin(a) * g
    else:
        n = min(x.shape[1], N - i); buf[:, i:i + n] += x[:, :n] * g
def put(x, t, g=1.0, pan=0.0): _put(sfx, x, t, g, pan)
def mput(x, t, g=1.0, pan=0.0): _put(mus, x, t, g, pan)

def ts(sec): return np.arange(int(sec * SR)) / SR
def norm(x, peak=.5): return x / (np.abs(x).max() + 1e-9) * peak
def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))
def fade(x, a=.003, r=.01):
    na, nr = int(a * SR), int(r * SR); x = x.copy()
    if na: x[:na] *= np.linspace(0, 1, na)
    if nr: x[-nr:] *= np.linspace(1, 0, nr)
    return x
def sweep(sec, f0, f1, bw=.35, env=None):
    """noise through a moving band-pass (STFT) -> airy swish whose colour moves."""
    n = int(sec * SR); x = rng.standard_normal(n + 2048); F = 2048; H = 512
    win = np.hanning(F); out = np.zeros(len(x)); fr = np.fft.rfftfreq(F, 1 / SR)
    for k, s in enumerate(range(0, n, H)):
        u = s / n; fc = f0 * (f1 / f0) ** u
        m = np.exp(-0.5 * (np.log(np.maximum(fr, 1) / fc) / bw) ** 2)
        out[s:s + F] += np.fft.irfft(np.fft.rfft(x[s:s + F] * win) * m, F) * win
    out = out[:n]; e = env if env is not None else np.sin(np.pi * np.linspace(0, 1, n) ** .7) ** 2
    return norm(out * e)
def reverb(x, sec=1.4, wet=.3, damp=6000):
    """simple stereo reverb: decaying filtered noise IR, decorrelated L/R."""
    n = int(sec * SR); t = np.arange(n) / SR; out = []
    for s in (1, 2):
        ir = band(np.random.default_rng(s).standard_normal(n), 150, damp) * np.exp(-t / (sec / 5))
        ir /= np.sqrt((ir ** 2).sum())
        cv = np.convolve(x, ir); out.append(np.pad(cv, (0, len(x) + n - len(cv))) * wet)
    dry = np.pad(x, (0, n)) * (1 - wet)
    return np.stack([dry + out[0], dry + out[1]])

# ------------------------------------------------------------------ SOUND PALETTE
def impact(g=1.0):      # cinematic boom: sub drop + tom body + bright crack + tail
    t = ts(2.2); f = 62 * (28 / 62) ** (t / 2.2)
    sub = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / .55)
    tom = np.sin(TAU * np.cumsum(160 * (70 / 160) ** (t / .3)) / SR) * np.exp(-t / .09) * .6
    cr = band(rng.standard_normal(len(t)), 1200, 7000) * np.exp(-t / .03) * .35
    return reverb(fade(sub + tom + cr, .001, .1), 1.8, .25) * g
def metal_hit(f=98, g=1.0):   # big metallic slam (inharmonic partials)
    t = ts(2.6); x = sum(a * np.sin(TAU * f * r * t + r) * np.exp(-t / d) for r, a, d in
                         [(1, 1, .9), (2.32, .6, .6), (4.25, .4, .35), (6.63, .25, .2), (9.1, .15, .12)])
    x += np.sin(TAU * np.cumsum(70 * (32 / 70) ** (t / 1.5)) / SR) * np.exp(-t / .4) * 1.2
    x += band(rng.standard_normal(len(t)), 2000, 9000) * np.exp(-t / .02) * .4
    return reverb(fade(norm(x, .9), .001, .2), 2.2, .3) * g
def braam(g=1.0):       # huge low brass-like stack for the reveal
    t = ts(3.2); x = np.zeros(len(t))
    for f0, a in [(36.7, 1), (73.4, .8), (110, .5), (146.8, .35), (220, .2)]:
        for dt in (-.6, 0, .7):
            ph = TAU * (f0 + dt) * t
            x += a * sum(np.sin(h * ph) / h for h in range(1, 9))   # band-limited saw
    env = np.minimum(1, t / .12) * np.exp(-t / 1.4)
    x = band(x * env, 30, 1800)
    return reverb(fade(norm(x, .9), .001, .3), 2.5, .3) * g
def rev_cymbal(sec=1.0, g=1.0):   # reverse cymbal swell into a cut
    t = ts(sec); x = band(rng.standard_normal(len(t)), 3500, 14000) * (t / sec) ** 3
    x = fade(x, .01, .004); return norm(x, .35) * g
def riser(sec=2.0, g=1.0):   # tonal + noise riser, builds tension
    t = ts(sec); u = t / sec; f = 110 * 8 ** u
    tone = sum(np.sin(TAU * np.cumsum(f * m) / SR) / m for m in (1, 1.5, 2))
    nz = sweep(sec, 400, 9000, .5, env=u ** 2)
    trem = .75 + .25 * np.sin(TAU * np.cumsum(4 + 18 * u) / SR)
    return norm((tone * .35 * u ** 2.2 + nz * .6) * trem, .4) * g
def whip(sec=.28, g=1.0, f0=900, f1=5000):   # fast swish
    return sweep(sec, f0, f1, .3, env=np.sin(np.pi * np.linspace(0, 1, int(sec * SR)) ** .4) ** 3) * .6 * g
def doppler(sec=.7, g=1.0):   # pass-by whoosh, pitch falls, travels L->R
    n = int(sec * SR); u = np.linspace(0, 1, n)
    x = sweep(sec, 2600, 500, .45, env=np.exp(-((u - .5) / .2) ** 2))
    return x * .7 * g, np.linspace(-.9, .9, n)
def swirl(sec=1.2, g=1.0):    # rotating air vortex (moving pan)
    n = int(sec * SR); u = np.linspace(0, 1, n)
    x = sweep(sec, 300, 3200, .5, env=np.sin(np.pi * u) ** 1.5)
    return x * .6 * g, np.sin(TAU * np.cumsum(1 + 5 * u) / SR)
def punch_air(g=1.0):         # short zoom "thwump" (low air + click)
    t = ts(.35); x = band(rng.standard_normal(len(t)), 80, 700) * np.exp(-t / .07)
    x += np.sin(TAU * np.cumsum(180 * (60 / 180) ** (t / .2)) / SR) * np.exp(-t / .06) * 1.2
    return fade(norm(x, .55), .001, .03) * g
def glitch_sfx(sec=.32, g=1.0, seed=1):   # digital stutter
    r = np.random.default_rng(seed); out = []; tot = 0
    while tot < sec:
        d = r.uniform(.015, .05); t = ts(d); k = r.integers(3)
        if k == 0: s = np.sign(np.sin(TAU * r.uniform(200, 1800) * t))
        elif k == 1: s = np.round(r.standard_normal(len(t)) * 2) / 2
        else: s = np.zeros(len(t))
        out.append(fade(s, .001, .002)); tot += d
    x = np.concatenate(out); return band(x, 150, 9000) * .18 * g
def shutter(g=1.0):           # camera shutter
    def clk(lo, hi, d): t = ts(d); return band(rng.standard_normal(len(t)), lo, hi) * np.exp(-t / (d / 5))
    x = np.zeros(int(.16 * SR)); a = clk(1500, 9000, .02); b = clk(800, 6000, .035)
    x[:len(a)] += a; i = int(.07 * SR); x[i:i + len(b)] += b * .8
    t = ts(.04); x[:len(t)] += np.sin(TAU * 140 * t) * np.exp(-t / .01) * .4
    return norm(x, .4) * g
def tap(f=2400, g=1.0):       # UI tap
    t = ts(.05); return fade(np.sin(TAU * f * t) * np.exp(-t / .008) + band(rng.standard_normal(len(t)), 3000, 9000) * np.exp(-t / .003) * .3, .0005, .005) * .3 * g
def notif(f1=1318.5, f2=1975.5, g=1.0):   # two-tone notification
    def bell(f, d): t = ts(d); return (np.sin(TAU * f * t) + .3 * np.sin(TAU * 2.01 * f * t)) * np.exp(-t / .18)
    a = bell(f1, .5); b = bell(f2, .7); x = np.zeros(int(.09 * SR) + len(b)); x[:len(a)] += a; x[int(.09 * SR):] += b
    return fade(x, .001, .05) * .14 * g
def chaching(g=1.0):          # register bell + coins
    t = ts(1.3); x = sum(a * np.sin(TAU * 2350 * r * t) * np.exp(-t / d) for r, a, d in [(1, 1, .5), (2.0, .4, .3), (2.76, .3, .2), (5.4, .15, .1)])
    for k in range(9):
        i = int((.04 + k * .045 + rng.uniform(0, .02)) * SR); tt = ts(.12); f = rng.uniform(4200, 7200)
        x[i:i + len(tt)] += np.sin(TAU * f * tt) * np.exp(-tt / .02) * .45
    return fade(x, .001, .1) * .12 * g
def magic(g=1.0):             # ascending sparkle arpeggio (verified)
    notes = [880, 1108.7, 1318.5, 1760, 2217.5, 2637]; x = np.zeros(int(1.6 * SR))
    for k, f in enumerate(notes):
        t = ts(1.0); s = (np.sin(TAU * f * t) + .25 * np.sin(TAU * 3 * f * t)) * np.exp(-t / .35)
        i = int(k * .065 * SR); x[i:i + len(s)] += s
    return reverb(fade(x, .001, .1) * .08, 1.6, .35) * g
def stamp(g=1.0):             # seal stamp: thud + snap
    t = ts(.4); x = np.sin(TAU * np.cumsum(120 * (55 / 120) ** (t / .15)) / SR) * np.exp(-t / .06)
    x += band(rng.standard_normal(len(t)), 900, 5000) * np.exp(-t / .012) * .5
    return fade(norm(x, .6), .0005, .05) * g
def arrow_thunk(g=1.0):       # arrow into target (wood + quiver)
    t = ts(.6); x = band(rng.standard_normal(len(t)), 300, 2500) * np.exp(-t / .015)
    x += np.sin(TAU * 320 * t) * np.exp(-t / .2) * np.sin(TAU * 18 * t) * .5 + np.sin(TAU * 110 * t) * np.exp(-t / .05)
    return fade(norm(x, .55), .0005, .05) * g
def scribble(sec=.9, g=1.0):  # pen on tablet
    t = ts(sec); m = (np.sin(TAU * 5.5 * t) * .5 + .5) ** 2 * (np.sin(TAU * 2.1 * t + 1) * .3 + .7)
    x = band(rng.standard_normal(len(t)), 2500, 8000) * m
    return fade(x, .02, .1) * .07 * g
def tick(hi=True, g=1.0):     # clock tick (woodblock)
    t = ts(.06); f = 2100 if hi else 1600
    x = np.sin(TAU * f * t) * np.exp(-t / .006) + band(rng.standard_normal(len(t)), 1500, 4000) * np.exp(-t / .003) * .6
    return fade(x, .0003, .005) * .3 * g
def pin_drop(g=1.0):          # falling whistle + ground thud
    t = ts(.45); w = np.sin(TAU * np.cumsum(1900 * (380 / 1900) ** (t / .45)) / SR) * (.4 + .6 * t / .45) * .12
    tt = ts(.6); th = np.sin(TAU * np.cumsum(110 * (45 / 110) ** (tt / .3)) / SR) * np.exp(-tt / .1)
    x = np.zeros(len(t) + len(tt)); x[:len(t)] += w; x[len(t):] += th * .7
    return fade(x, .01, .05) * g
def bubble(f=600, g=1.0):     # icon pop
    t = ts(.11); return fade(np.sin(TAU * np.cumsum(f * (1 + 2.2 * (t / .11) ** .5)) / SR) * np.exp(-t / .03), .001, .01) * .3 * g
def door_open(g=1.0):         # heavy door: low knock + air rush
    t = ts(1.6); x = np.sin(TAU * np.cumsum(65 * (40 / 65) ** (t / .5)) / SR) * np.exp(-t / .18) * .8
    x += band(rng.standard_normal(len(t)), 120, 1200) * np.sin(np.pi * np.minimum(1, t / 1.6)) ** 2 * .25
    return reverb(fade(x, .002, .2), 1.8, .3) * g
def oud_pluck(f, sec=1.2, g=1.0):   # Karplus-Strong pluck (Gulf colour)
    n = int(sec * SR); p = int(SR / f); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = .5 * (buf[i % p] + buf[(i + 1) % p]) * .996
    return fade(band(out, 80, 5000), .001, .05) * .25 * g
def shimmer(sec=1.4, g=1.0):
    t = ts(sec); e = np.sin(np.pi * t / sec) ** 2
    x = sum(np.sin(TAU * f * t + k) * (1 + .3 * np.sin(TAU * (3 + k) * t)) for k, f in enumerate((1568, 2093, 2637, 3136)))
    return reverb(x * e * .025, 1.2, .3) * g
def downlifter(sec=1.4, g=1.0):
    t = ts(sec); u = t / sec; x = np.sin(TAU * np.cumsum(900 * (60 / 900) ** u) / SR) * (1 - u) ** 1.5 * .3
    x += sweep(sec, 4000, 200, .5, env=(1 - u) ** 2) * .4
    return fade(x, .01, .1) * g
def tonal_hit(f, g=1.0):      # end-card pitched hits
    t = ts(1.0); x = sum(a * np.sin(TAU * f * m * t) for m, a in [(1, 1), (2, .4), (3, .2)]) * np.exp(-t / .3)
    x += np.sin(TAU * np.cumsum(140 * (55 / 140) ** (t / .2)) / SR) * np.exp(-t / .08)
    return reverb(fade(norm(x, .5), .001, .05), 1.2, .25) * g

# ------------------------------------------------------------------ MUSIC BED (quiet, driving, 120 BPM, D hijaz)
BPM = 120; B = 60 / BPM
def kick(g=1): t = ts(.35); return fade(np.sin(TAU * np.cumsum(110 * (45 / 110) ** (t / .12)) / SR) * np.exp(-t / .12), .001, .03) * g
def hat(g=1, open_=False): t = ts(.18 if open_ else .05); return band(rng.standard_normal(len(t)), 7000, 15000) * np.exp(-t / (.05 if open_ else .012)) * .25 * g
def clap(g=1):
    t = ts(.25); x = band(rng.standard_normal(len(t)), 900, 4000) * np.exp(-t / .05)
    for d in (.0, .012, .024): i = int(d * SR); x[i:i + 200] *= 1.6
    return reverb(x * .3 * g, .8, .3)
def bass(f, sec, g=1):  # warm rounded bass (few harmonics, plucky)
    t = ts(sec); x = sum(np.sin(TAU * f * h * t) / h ** 1.6 for h in range(1, 6)) * np.exp(-t / (sec * .7))
    return fade(x, .004, .03) * .35 * g
def pad(fs, sec, g=1):
    t = ts(sec); x = sum(np.sin(TAU * f * t + i) + .5 * np.sin(TAU * f * 1.003 * t) for i, f in enumerate(fs))
    e = np.minimum(1, t / .8) * np.minimum(1, (sec - t) / .8)
    return x * e * .05 * g
D2, Eb2, Fs2, G2, A2, Bb2, C3 = 73.42, 77.78, 92.5, 98.0, 110.0, 116.54, 130.81
prog = [(D2, [293.7, 370.0, 440.0]), (Eb2, [311.1, 392.0, 466.2]), (65.41, [261.6, 329.6, 392.0]), (D2, [293.7, 370.0, 440.0])]
arp_notes = [587.3, 622.3, 740.0, 784.0, 880.0, 784.0, 740.0, 622.3]   # hijaz motif

T0 = 3.54   # music enters on the first big hit ("ركّز")
bar = 4 * B; t = T0; bi = 0
while t < 36.44 - .01:
    root, chord = prog[(bi // 2) % 4]
    sec_ = 'A' if t < 13.12 else ('B' if t < 21.72 else ('C' if t < 33.7 else 'D'))
    lvl = {'A': .7, 'B': .85, 'C': 1.0, 'D': 1.1}[sec_]
    if bi % 2 == 0: mput(pad(chord, bar * 2 + .3), t, .9 * lvl)
    for k in range(8):   # 8th-note bass, octave bounce
        tt = t + k * B / 2
        if tt >= 36.3: break
        mput(bass(root * (2 if k % 4 == 3 else 1), B / 2 * .95), tt, lvl)
    for k in range(4):   # beats
        tt = t + k * B
        if tt >= 36.3: break
        if sec_ == 'A': (k in (0, 2)) and mput(kick(.7), tt, lvl)
        else: mput(kick(.8), tt, lvl)
        if sec_ in 'CD' and k in (1, 3): mput(clap(.6), tt, lvl)
    if sec_ in 'BCD':
        for k in range(8 if sec_ == 'B' else 16):
            tt = t + k * (B / 2 if sec_ == 'B' else B / 4)
            if tt < 36.3: mput(hat(.5 if k % 2 else .8, open_=(sec_ != 'B' and k % 8 == 6)), tt, lvl, pan=.35 if k % 2 else -.2)
    if sec_ in 'CD':
        for k in range(8):
            tt = t + k * B / 2
            if tt < 36.3: mput(oud_pluck(arp_notes[(k + bi * 3) % 8], .5, .5), tt, lvl, pan=-.4 if k % 2 else .4)
    t += bar; bi += 1
# breathe: duck the bed to near-silence for 0.5 s before each big moment, then return
def hole(t0, t1, depth=.15):
    a, b = int(t0 * SR), int(t1 * SR); n = b - a; e = np.ones(n) * depth
    r = min(int(.05 * SR), n // 2); e[:r] = np.linspace(1, depth, r); mus[:, a:b] *= e
hole(24.25, 24.82); hole(35.95, 36.44, .0)
# tail after the reveal: sustained pad + plucks
mput(pad([293.7, 370.0, 440.0, 587.3], 5.4), 36.44, 1.0)
for k, f in enumerate([587.3, 740.0, 880.0, 1174.7]): mput(oud_pluck(f, 1.4, .6), 37.0 + k * .5, 1, pan=(-.3, .3)[k % 2])

# ------------------------------------------------------------------ EVENTS (locked to the v5 motion)
put(rev_cymbal(.75, .9), .02)                                  # opening light lines build
put(punch_air(1.0), .75); put(whip(.3, .7, 600, 4000), .7, pan=-.3)   # slit on shop owner (leak)
for i, (f, pn) in enumerate([(620, -.6), (760, .5), (900, -.2), (1050, .7)]): put(bubble(f), 1.5 + i * .17, .9, pn)  # icons pop out
put(riser(.9, .7), 2.65); put(impact(1.0), 3.54)              # «ركّز» big hit
put(metal_hit(147, .45), 4.12)                                 # second line
put(rev_cymbal(.4, .8), 4.22); put(punch_air(1.1), 4.62)      # punch into phone scene
for i in range(3): put(tap(2200 + i * 300), 5.6 + i * .5, .8, pan=(-.3, .2, .4)[i])   # feed scroll taps
x_, pn_ = doppler(.6, .9); put(x_, 6.95, pan=pn_)             # whip to hand+phone
put(tap(2800), 7.42, .9); put(notif(1174.7, 1568), 7.75, .9)  # «إدارة» tap + icons fly
put(shutter(1.0), 8.5, pan=-.2); put(shutter(.8), 8.78, pan=.3)   # «صناعة محتوى»: camera
put(whip(.25, .8, 1500, 7000), 8.45, pan=.4)
put(rev_cymbal(.5, .6), 9.85); put(punch_air(1.0), 10.32)     # campaigns punch
for i, f in enumerate([(1318.5, 1760), (1396.9, 1864.7), (1568, 2093)]): put(notif(*f), 10.55 + i * .28, .8, pan=(-.5, .5, 0)[i])  # campaign notifications
x_, pn_ = doppler(.55, .8); put(x_, 11.3, pan=-pn_)           # whip to city (R->L)
put(whip(.32, .8, 3000, 9000), 12.42, pan=.6); put(arrow_thunk(1.0), 12.76)   # arrow flies & hits
put(glitch_sfx(.3, 1.0, 3), 12.98)                            # glitch into verified
put(stamp(1.0), 13.12); put(magic(1.0), 13.3)                 # verified badge stamp + sparkle
put(shimmer(1.2, .8), 14.0)
x_, pn_ = swirl(.7, .8); put(x_, 14.6, pan=pn_)               # spin into design
put(scribble(1.2, 1.0), 15.2, pan=.2)                          # pen on tablet
put(whip(.22, .7, 1200, 6000), 16.6, pan=-.5); put(tap(1900), 16.82, .7)   # split panel snaps in
put(glitch_sfx(.22, .8, 7), 17.3); put(whip(.3, .6, 800, 3000), 17.35)     # whip into stores
put(chaching(1.0), 17.9)                                       # «متاجر»
put(rev_cymbal(.45, .7), 18.62); put(punch_air(.9), 19.05)    # iris into delivery
put(door_open(1.0), 19.6); put(shimmer(1.4, .9), 20.4)        # doors open into light
put(impact(.6), 21.72); x_, pn_ = swirl(1.6, 1.0); put(x_, 21.7, pan=pn_)  # vortex of services
for i in range(6): put(bubble(500 + i * 110), 22.0 + i * .12, .6, pan=(-.7, .7)[i % 2])
put(riser(1.2, .8), 23.6); put(metal_hit(98, 1.0), 24.82)     # roof slams
put(rev_cymbal(.6, .7), 25.35); put(glitch_sfx(.25, .7, 9), 25.85); put(punch_air(.8), 25.92)   # into Kuwait
for k, f in enumerate([293.7, 311.1, 370.0, 440.0]): put(oud_pluck(f, 1.4, .7), 26.3 + k * .2, 1, pan=(-.3, .3)[k % 2])  # Gulf colour
put(shimmer(1.6, 1.0), 27.1)                                   # gold light «الكويت»
x_, pn_ = doppler(.45, .9); put(x_, 28.62, pan=pn_)           # whip to Liberation Tower
put(glitch_sfx(.3, .9, 13), 29.66)                            # spin into where/when
put(pin_drop(1.0), 30.86)                                      # «وين» pin
for k in range(6): put(tick(k % 2 == 0, .9), 32.0 + k * .25, pan=.2)   # «متى» clock
put(rev_cymbal(.6, .6), 33.15); put(impact(.5), 33.7)          # montage starts
x_, pn_ = doppler(.4, .7); put(x_, 34.25, pan=pn_)            # cut to spotlight
x_, pn_ = doppler(.4, .7); put(x_, 34.98, pan=-pn_)           # cut to box
put(riser(1.45, 1.0), 34.5)                                     # build
put(braam(1.0), 36.44); put(impact(.9), 36.44); put(shimmer(2.0, 1.0), 36.6)   # «غير» reveal
for t_, f, g in [(36.95, 293.7, .45), (37.3, 370.0, .4), (37.6, 440.0, .4)]: put(tonal_hit(f, g), t_)   # end lines
put(fade(downlifter(1.4, .22)[:], .35, .3), 40.3)                                  # out

# ------------------------------------------------------------------ MIX
a = np.abs(vo); w = int(.05 * SR); e = np.convolve(a, np.ones(w) / w, 'same')
e = np.clip(e / (np.percentile(e, 99) + 1e-9) * 2.2, 0, 1)
e = np.convolve(e, np.ones(int(.2 * SR)) / int(.2 * SR), 'same')        # smooth envelope
voR = np.sqrt(np.mean(vo[vo != 0] ** 2))
mus *= voR / (np.sqrt(np.mean(mus ** 2)) + 1e-9) * .16                   # bed ~ -16 dB under the voice
sfx *= .7
mix = np.stack([vo, vo]) + mus * (1 - .65 * e) + sfx * (1 - .45 * e)
fo = int(.8 * SR); mix[:, -fo:] *= np.linspace(1, 0, fo)
mix /= np.abs(mix).max() * 1.1
with wave.open('mix_v5.wav', 'wb') as wv:
    wv.setnchannels(2); wv.setsampwidth(2); wv.setframerate(SR)
    wv.writeframes((mix.T * 32767).astype(np.int16).tobytes())
print('ok')
