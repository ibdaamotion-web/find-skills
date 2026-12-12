# Clean mix: voice-over + a few soft SFX locked to the motion. No music, no drones, no noise beds.
import numpy as np, subprocess, wave
SR = 48000; DUR = 42.0; N = int(SR * DUR); rng = np.random.default_rng(5)

def load(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(r, np.int16).astype(np.float32) / 32768

vo = np.zeros(N); v = load('../audio/vo2.mp3'); vo[:len(v)] = v[:N]
sfx = np.zeros(N)

def put(x, t, g=1.0):
    i = int(t * SR); x = x[:max(0, N - i)]; sfx[i:i + len(x)] += x * g

def band(x, lo, hi):  # clean FFT band-pass
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))

def whoosh(sec=.5, lo=250, hi=2500):
    n = int(sec * SR); t = np.linspace(0, 1, n)
    x = band(rng.standard_normal(n), lo, hi)
    e = np.sin(np.pi * t ** .8) ** 3          # smooth swell, no hard edges
    x = x * e; return x / (np.abs(x).max() + 1e-9) * .5

def thump(f0=90, f1=40, sec=.9, g=1.0):  # clean low hit (no distortion)
    n = int(sec * SR); t = np.arange(n) / SR
    f = f0 * (f1 / f0) ** (t / sec); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .22)
    x[:int(.004 * SR)] *= np.linspace(0, 1, int(.004 * SR))
    return x * .8 * g

def pop(f=700):
    n = int(.09 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (f + 900 * np.exp(-t / .01)) * t) * np.exp(-t / .025) * .35

def ding(f=1320, sec=1.0):
    t = np.arange(int(sec * SR)) / SR
    return (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 2 * t)) * np.exp(-t / .3) * .16

def shimmer(sec=1.2):
    t = np.arange(int(sec * SR)) / SR; e = np.sin(np.pi * t / sec) ** 2
    return sum(np.sin(2 * np.pi * f * t) for f in (1568, 2093, 2637)) * e * .035

def swell(sec=.8):  # tonal rise instead of noise riser
    t = np.arange(int(sec * SR)) / SR; f = 180 * (4 ** (t / sec))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / sec) ** 2 * .12

# ---- events (seconds) = moments of visible motion in the v4 page
put(whoosh(.6, 300, 3000), .05, .6)              # opening light lines
put(whoosh(.6), .75, .7)                         # slit opens on shop owner
for i in range(3): put(pop(650 + i * 120), 1.55 + i * .2, .9)   # icons pop out
put(swell(.45), 3.1, .8); put(thump(95, 42, 1.0), 3.54, 1.0)    # focus -> hit
put(thump(120, 60, .5, .6), 4.12)                # second line slams
put(whoosh(.5), 4.45, .8)                        # zoom into phone scene
put(whoosh(.45), 7.15, .7)                       # wipe to hand + phone
put(whoosh(.45), 8.4, .7)                        # split screen
put(whoosh(.45), 10.15, .7)                      # campaigns dashboard
put(whoosh(.45), 11.35, .6)                      # wipe to city
put(whoosh(.35, 600, 4000), 12.4, .5); put(thump(140, 70, .45, .7), 12.76); put(ding(1760), 12.78, .7)  # arrow hits
put(whoosh(.5), 12.95, .7)                       # wipe to verified
put(ding(1320), 13.7, .8); put(shimmer(1.0), 13.8, 1)
put(whoosh(.45, 200, 1800), 14.85, .6)           # design scene
put(whoosh(.35, 500, 3500), 16.6, .5)            # split panel slides in
put(whoosh(.45), 17.3, .7)                       # stores reveal
put(whoosh(.45), 18.9, .7)                       # iris into delivery
put(swell(.9), 20.8, .7); put(shimmer(1.0), 21.2, .8)          # door light
put(whoosh(.6), 21.55, .8)                       # into the icon vortex
put(swell(.7), 24.1, .8); put(thump(80, 35, 1.2, 1.1), 24.82)  # roof slams
put(whoosh(.7), 25.75, .7)                       # slit on Kuwait Towers
put(shimmer(1.2), 27.1, 1)                       # gold light sweep
put(whoosh(.35, 400, 3500), 28.65, .6)           # whip to Liberation Tower
put(whoosh(.45), 29.6, .6)                       # where / when
put(thump(110, 50, .6, .7), 31.3); put(pop(520), 32.06, 1)     # pin drop, clock pop
put(whoosh(.5), 33.55, .6)                       # montage starts
put(swell(1.6), 34.8, .9)                        # build to the reveal
put(thump(70, 30, 1.6, 1.2), 36.44); put(shimmer(1.6), 36.5, 1.2)  # "غير"
for t, g in [(36.95, .5), (37.3, .4), (37.6, .35)]: put(thump(150, 80, .4, g), t)  # end lines
put(whoosh(.8, 200, 1500), 41.0, .4)             # out

# ---- mix: SFX tucked under the voice (sidechain), voice stays on top
a = np.abs(vo); w = int(.06 * SR); e = np.convolve(a, np.ones(w) / w, 'same'); e = np.clip(e / (np.percentile(e, 99) + 1e-9) * 2, 0, 1)
e = np.convolve(e, np.ones(int(.15 * SR)) / int(.15 * SR), 'same')   # smooth ducking, no pumping
mix = vo * 1.0 + sfx * (1 - .7 * e) * .55
fo = int(.6 * SR); mix[-fo:] *= np.linspace(1, 0, fo)
mix /= np.abs(mix).max() * 1.12
with wave.open('mix_clean.wav', 'wb') as wv:
    wv.setnchannels(1); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok')
