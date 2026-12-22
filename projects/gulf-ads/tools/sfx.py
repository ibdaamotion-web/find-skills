"""Synthesises every sound effect from scratch and mixes it with the voice-over. No samples, no music.
usage: python3 tools/sfx.py <ID> <cues.json> <voice.m4a> <duration> <out.wav>"""
import sys, json, subprocess, zlib, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; PI2 = 2 * np.pi
def T(d): return np.arange(int(d * SR)) / SR
class N:
    def __init__(s, seed): s.r = np.random.default_rng(seed)
    def w(s, d): return s.r.standard_normal(int(d * SR))
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [max(20, lo), min(hi, 23000)], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, min(f, 23000), 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def ex(t, k): return np.exp(-t * k)
def at(t, a): return np.clip(t / a, 0, 1)
def glide(t, f0, f1, k): return np.sin(PI2 * np.cumsum(f1 + (f0 - f1) * np.exp(-t * k)) / SR)
def sweep(x, f0, f1, q=1.2, curve=1.0):          # noise through a moving band-pass (state variable filter by blocks)
    n = len(x); out = np.zeros(n); B = 512; win = np.hanning(2 * B)
    for i in range(0, n, B):
        seg = x[max(0, i - B):i + B]; 
        u = min(1, i / max(1, n)) ** curve; f = f0 * (f1 / f0) ** u; s = np.fft.rfft(np.pad(seg, (2 * B - len(seg), 0)) * win); fr = np.fft.rfftfreq(2 * B, 1 / SR); s *= np.exp(-0.5 * (np.log2(np.maximum(fr, 1) / f) * q) ** 2); y = np.fft.irfft(s); e = min(n, i + B) ; a0 = i - B; ys = y[max(0, -a0):]; j = max(0, a0); m = min(len(ys), n - j); out[j:j + m] += ys[:m]
    return out
def sat(x, g=2.0): return np.tanh(x * g) / np.tanh(g)
def nm(x): return x / (np.max(np.abs(x)) + 1e-9)
def make(name, n, p=1.0, d=None):
    if name == 'boom': t = T(0.9); return nm(sat(glide(t, 150 * p, 42 * p, 16) * ex(t, 4.6), 2.2) + 0.35 * lp(n.w(0.9), 900) * ex(t, 22) + 0.3 * bp(n.w(0.9), 1500, 5000) * ex(t, 90))
    if name == 'explosion': t = T(1.9); return nm(0.95 * sat(glide(t, 170 * p, 34 * p, 9) * ex(t, 2.8), 2.5) + 0.9 * lp(n.w(1.9), 700) * ex(t, 4.2) + 0.7 * bp(n.w(1.9), 700, 4200) * ex(t, 9) + 0.55 * hp(n.w(1.9), 4000) * ex(t, 26) + 0.25 * bp(n.w(1.9), 200, 1500) * ex(t, 2) * (0.6 + 0.4 * np.sin(t * 40)))
    if name == 'slam': t = T(0.5); return nm(sat(glide(t, 210 * p, 58 * p, 26) * ex(t, 9), 2.4) + 0.7 * bp(n.w(0.5), 900, 6000) * ex(t, 55) + 0.35 * bp(n.w(0.5), 200, 900) * ex(t, 24))
    if name == 'thud': t = T(0.35); return nm(glide(t, 160 * p, 65 * p, 30) * ex(t, 13) + 0.35 * lp(n.w(0.35), 1400) * ex(t, 60))
    if name == 'wood': t = T(0.28); return nm(sum(a * np.sin(PI2 * f * p * t) * ex(t, k) for f, a, k in [(190, 1, 18), (415, .7, 30), (870, .5, 45), (1530, .3, 70)]) + 0.5 * bp(n.w(0.28), 800, 5000) * ex(t, 110))
    if name in ('whoosh', 'swish', 'swipe'):
        L = {'whoosh': .62, 'swish': .34, 'swipe': .3}[name]; t = T(L); u = t / L; pk = .55; e = np.where(u < pk, (u / pk) ** 2.2, ((1 - u) / (1 - pk)) ** 1.6); x = n.w(L); lo = {'whoosh': 320, 'swish': 900, 'swipe': 1300}[name] * p; return nm((sweep(x, lo, lo * 6.5, 1.3) + 0.4 * sweep(n.w(L), lo * 2.5, lo * 9, 2)) * e)
    if name == 'riser': t = T(d); u = t / d; return nm((sweep(n.w(d), 300, 7000, 1.5) * 1.6 + 0.5 * np.sign(np.sin(PI2 * np.cumsum(110 * 2 ** (u * 2.6)) / SR)) * (0.5 + 0.5 * np.sin(PI2 * np.cumsum(6 + 26 * u) / SR)) * 0.5) * u ** 1.8 * np.clip((1 - u) * 40, 0, 1))
    if name == 'suck': t = T(d); u = t / d; return nm(sweep(n.w(d), 5000, 300, 1.4) * u ** 2.4 + .5 * np.sin(PI2 * np.cumsum(700 * 2 ** (-2.4 * u)) / SR) * u ** 3) * np.clip((1 - u) * 60, 0, 1)
    if name == 'dive': t = T(d); u = t / d; return nm(sweep(n.w(d), 250 * p, 5200 * p, 1.3) * u ** 2 + .55 * np.sin(PI2 * np.cumsum(90 * p * 2 ** (u * 2.8)) / SR) * u ** 2.5 + .3 * np.sin(PI2 * np.cumsum(135 * p * 2 ** (u * 2.8)) / SR) * u ** 3) * np.clip((1 - u) * 30, 0, 1)
    if name == 'fall': t = T(d); u = t / d; return nm(np.sin(PI2 * np.cumsum(1500 * p * 2 ** (-2.3 * u)) / SR + 2 * np.sin(t * 50)) * .5 * (.2 + u) + sweep(n.w(d), 4500, 500, 1.4) * u ** 1.5 * 1.3) * np.clip((1 - u) * 50, 0, 1) * at(t, .02)
    if name == 'wind': t = T(d); return nm(bp(n.w(d), 180, 900) * (0.4 + 0.6 * t / d)) * at(t, .05) * np.clip((d - t) * 20, 0, 1)
    if name == 'pop': t = T(0.16); return nm(np.sin(PI2 * np.cumsum(330 * p + 900 * p * at(t, .05)) / SR) * ex(t, 32) * at(t, .002) + .25 * bp(n.w(.16), 1500, 6000) * ex(t, 160))
    if name == 'blip': t = T(0.13); return nm((np.sin(PI2 * 520 * p * t + 1.5 * np.sin(PI2 * 9 * t)) + .4 * np.sin(PI2 * 1040 * p * t)) * ex(t, 22) * at(t, .006))
    if name == 'bounce': t = T(0.3); return nm(np.sin(PI2 * np.cumsum(140 * p + 230 * p * at(t, .12)) / SR) * ex(t, 13) * at(t, .003) + .3 * lp(n.w(.3), 1500) * ex(t, 80))
    if name == 'boing': t = T(0.62); return nm(np.sin(PI2 * np.cumsum(230 * p * (1 + .38 * np.sin(PI2 * 11 * t) * ex(t, 4))) / SR) * ex(t, 6) + .4 * np.sin(PI2 * np.cumsum(460 * p * (1 + .3 * np.sin(PI2 * 11 * t) * ex(t, 4))) / SR) * ex(t, 9))
    if name == 'ding': t = T(1.1); return nm(sum(a * np.sin(PI2 * 1175 * p * r * t) * ex(t, k) for r, a, k in [(1, 1, 5), (2.01, .45, 8), (2.99, .28, 11), (5.4, .14, 20)]) * at(t, .001))
    if name == 'notify': t = T(.7); y = np.zeros_like(t); 
    if name == 'notify':
        for s, f in [(0, 988), (.11, 1319)]: q = np.clip(t - s, 0, None); y += (t >= s) * (np.sin(PI2 * f * p * q) + .35 * np.sin(PI2 * 2 * f * p * q)) * ex(q, 9)
        return nm(y)
    if name == 'send': t = T(.28); return nm(np.sin(PI2 * np.cumsum(480 * p * 2 ** (t / .28 * 1.3)) / SR) * ex(t, 9) * at(t, .01) + .8 * sweep(n.w(.28), 900, 5000) * ex(t, 9))
    if name == 'shimmer':
        L = 1.5; t = T(L); y = np.zeros_like(t); sc = [1047, 1319, 1568, 2093, 2637, 3136, 4186, 5274]
        for i in range(16): s = i * .045; q = np.clip(t - s, 0, None); y += (t >= s) * np.sin(PI2 * sc[(i * 3) % 8] * p * q) * ex(q, 7) * (.5 + .5 * n.r.random())
        return nm(y + .25 * hp(n.w(L), 7000) * ex(t, 3.5))
    if name in ('glass', 'debris'):
        L = 1.2; t = T(L); y = (.8 if name == 'glass' else .3) * hp(n.w(L), 3000) * ex(t, 16); 
        for i in range(46 if name == 'glass' else 26):
            s = n.r.random() ** 2 * .85; f = (2200 + n.r.random() * 6500) if name == 'glass' else (160 + n.r.random() * 900); q = np.clip(t - s, 0, None); y += (t >= s) * np.sin(PI2 * f * q) * ex(q, 24 + n.r.random() * 40) * (.12 + .3 * n.r.random())
        return nm(y)
    if name == 'crack': t = T(.45); y = np.zeros_like(t); [y.__iadd__((t >= s) * bp(n.w(.45), 1500, 9000) * np.exp(-np.clip(t - s, 0, None) * 90) * a) for s, a in [(0, 1), (.07, .6), (.12, .8), (.2, .5), (.27, .9)]]; return nm(y)
    if name in ('scroll',): t = T(d); g = np.mod(t * 26, 1); return nm(bp(n.w(d), 1800, 7000) * np.exp(-g * 14) + .35 * bp(n.w(d), 400, 1600)) * at(t, .02) * np.clip((d - t) * 14, 0, 1)
    if name == 'type':
        t = T(d); y = np.zeros_like(t); s = 0
        while s < d - .04: q = np.clip(t - s, 0, None); f = 1700 + 900 * n.r.random(); y += (t >= s) * (bp(n.w(d), 1800, 7500) * .8 + np.sin(PI2 * f * q) * .5) * ex(q, 170) * (.6 + .4 * n.r.random()); s += .045 + .05 * n.r.random()
        return nm(y)
    if name == 'scribble': t = T(d); return nm(bp(n.w(d), 1600, 6500) * (.25 + .75 * np.abs(np.sin(PI2 * 5.5 * t))) * (.7 + .3 * np.sin(PI2 * 31 * t))) * at(t, .02) * np.clip((d - t) * 20, 0, 1)
    if name == 'sizzle': t = T(d); c = (n.r.random(len(t)) > .9985).astype(float); c = fftconvolve(c, ex(T(.006), 700))[:len(t)]; return nm(.45 * hp(n.w(d), 4500) * .5 + 1.4 * hp(c * n.w(d), 2000)) * at(t, .08) * np.clip((d - t) * 4, 0, 1)
    if name in ('splash', 'splat'):
        L = .6 if name == 'splash' else .35; t = T(L); y = sweep(n.w(L), 900, 3800 if name == 'splash' else 500, 1.2) * ex(t, 8 if name == 'splash' else 16)
        for i in range(12): s = n.r.random() * L * .6; q = np.clip(t - s, 0, None); y = y + (t >= s) * np.sin(PI2 * np.cumsum(400 + 900 * n.r.random() + 3500 * q) / SR) * ex(q, 55) * .25 * np.max(np.abs(y))
        return nm(y)
    if name == 'spray': t = T(.42); return nm(hp(n.w(.42), 3500) * at(t, .02) * ex(t, 6) + .4 * bp(n.w(.42), 1500, 4000) * ex(t, 20))
    if name == 'heart': t = T(.5); b = lambda s, a: (t >= s) * glide(np.clip(t - s, 0, None), 95, 44, 24) * np.exp(-np.clip(t - s, 0, None) * 15) * a; return nm(sat(b(0, 1) + b(.2, .75), 2.2) + .12 * lp(n.w(.5), 500) * ex(t, 20))
    if name == 'brake': t = T(.4); return nm(np.sin(PI2 * np.cumsum(1900 - 900 * t / .4 + 60 * np.sin(PI2 * 38 * t)) / SR) * .6 * ex(t, 5) + bp(n.w(.4), 1500, 5200) * ex(t, 9)) * at(t, .01)
    if name == 'powerdown': t = T(.75); u = t / .75; ph = np.cumsum(520 * p * 2 ** (-3 * u)) / SR; return nm((np.sin(PI2 * ph) + .4 * np.sign(np.sin(PI2 * ph)) * .5) * (1 - u) ** 1.2)
    if name == 'scan': t = T(d); return nm(np.sin(PI2 * np.cumsum(620 + 420 * np.sin(PI2 * .58 * t)) / SR) * (.6 + .4 * np.sign(np.sin(PI2 * 22 * t))) + .5 * bp(n.w(d), 2500, 6000) * .5) * at(t, .05) * np.clip((d - t) * 8, 0, 1)
    if name in ('click', 'tick', 'tock'): t = T(.09); f = {'click': 2600, 'tick': 3400, 'tock': 760}[name] * p; return nm(np.sin(PI2 * f * t) * ex(t, 85 if name != 'tock' else 60) + (.5 if name != 'tock' else .6) * bp(n.w(.09), f * .8, f * 4) * ex(t, 170) + (.6 * np.sin(PI2 * f * .5 * t) * ex(t, 50) if name == 'tock' else 0))
    if name == 'shutter': t = T(.26); return nm(bp(n.w(.26), 1200, 8000) * (ex(t, 90) + (t > .09) * np.exp(-np.clip(t - .09, 0, None) * 70)) + .5 * glide(t, 300, 120, 40) * ex(t, 40))
    if name == 'gear': t = T(d); g = np.mod(t * 11, 1); return nm(bp(n.w(d), 700, 3500) * np.exp(-g * 18) + .3 * np.sin(PI2 * (70 + 30 * t / d) * t)) * at(t, .03) * np.clip((d - t) * 12, 0, 1)
    if name == 'rocket': t = T(d); u = t / d; return nm(lp(n.w(d), 900) * 1.2 + .7 * sweep(n.w(d), 500, 3500)) * at(t, .06) * (1 - u) ** 1.1
    if name == 'roll': t = T(d); return nm(lp(n.w(d), 260) * (.6 + .4 * np.sin(PI2 * 9 * t))) * at(t, .05) * np.clip((d - t) * 10, 0, 1)
    if name == 'step': t = T(.14); return nm(glide(t, 190 * p, 90 * p, 40) * ex(t, 30) + .5 * bp(n.w(.14), 900, 3500) * ex(t, 90))
    if name == 'kick': t = T(.32); return nm(sat(glide(t, 180, 48, 34) * ex(t, 11), 2))
    if name == 'clap': t = T(.26); y = sum((t >= s) * np.exp(-np.clip(t - s, 0, None) * k) for s, k in [(0, 180), (.012, 180), (.026, 26)]); return nm(bp(n.w(.26), 900, 4200) * y)
    if name == 'bongo': t = T(.26); return nm(glide(t, 420 * p, 270 * p, 40) * ex(t, 17) + .25 * bp(n.w(.26), 1200, 5000) * ex(t, 130))
    if name == 'horn': t = T(.42); f = 392; return nm(sum(np.sin(PI2 * f * m * k * t) / k for m in (1, 1.26) for k in range(1, 7)) * at(t, .015) * np.clip((.42 - t) * 12, 0, 1) * (1 - .3 * (np.abs(t - .16) < .02)))
    raise KeyError(name)
LV = dict(boom=.62, explosion=.8, slam=.5, thud=.45, wood=.42, whoosh=.42, swish=.32, swipe=.34, riser=.3, suck=.42, dive=.5, fall=.34, wind=.2, pop=.34, blip=.2, bounce=.36, boing=.26, ding=.2, notify=.2, send=.26, shimmer=.17, glass=.4, debris=.34, crack=.4, scroll=.3, type=.24, scribble=.28, sizzle=.17, splash=.3, splat=.36, spray=.2, heart=.6, brake=.2, powerdown=.24, scan=.12, click=.26, tick=.2, tock=.36, shutter=.42, gear=.18, rocket=.36, roll=.5, step=.34, kick=.5, clap=.28, bongo=.32, horn=.1)
WET = dict(explosion=.3, boom=.2, glass=.3, shimmer=.45, ding=.35, slam=.16, dive=.2, whoosh=.14, pop=.1, tock=.12, notify=.2)
def main(cues, voice, dur, out):
    L = int(dur * SR); dry = np.zeros((L, 2)); wet = np.zeros((L, 2))
    for i, c in enumerate((lambda j: j['sfx'] if isinstance(j, dict) else j)(json.load(open(cues)))):
        t0, name, g = c[:3]; o = c[3] if len(c) > 3 else {}; n = N(zlib.crc32(f'{i}{name}'.encode())); y = make(name, n, o.get('p', 1), max(.06, o['d']) if 'd' in o else (.6 if name in ('riser', 'suck', 'dive', 'fall', 'wind', 'scroll', 'type', 'sizzle', 'scan', 'gear', 'rocket', 'roll', 'scribble') else None))
        y = y * g * LV[name]; f = min(len(y), 240); y[-f:] *= np.linspace(1, 0, f); pan = 0 if name in ('boom', 'explosion', 'slam', 'heart', 'kick', 'riser', 'dive') else (n.r.random() - .5) * .7; st = np.stack([y * np.sqrt((1 - pan) / 2) * 1.414, y * np.sqrt((1 + pan) / 2) * 1.414], 1); s = int(round(t0 * SR))
        if s < 0: st = st[-s:]; s = 0
        m = min(len(st), L - s)
        if m <= 0: continue
        dry[s:s + m] += st[:m]; wet[s:s + m] += st[:m] * WET.get(name, .07)
    r = np.random.default_rng(5); ir = r.standard_normal((int(1.1 * SR), 2)) * np.exp(-np.arange(int(1.1 * SR)) / SR * 5.5)[:, None]; ir = np.stack([lp(ir[:, k], 6500) for k in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); sfx = dry + np.stack([fftconvolve(wet[:, k], ir[:, k])[:L] for k in (0, 1)], 1)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', voice, '-af', 'aresample=48000:resampler=soxr,highpass=f=75,equalizer=f=3200:t=q:w=1.1:g=2,equalizer=f=9500:t=q:w=.9:g=2.5,acompressor=threshold=-20dB:ratio=2.6:attack=8:release=120:makeup=1.5', '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout; v = np.frombuffer(raw, np.float32).astype(float); v = np.pad(v, (0, max(0, L - len(v))))[:L]; act = np.abs(v); rms = np.sqrt((v[act > .02] ** 2).mean()); v *= .16 / rms
    env = np.sqrt(np.maximum(lp(v ** 2, 7, 1), 0)); duck = 1 - .48 * np.clip(env / .11, 0, 1); mix = v[:, None] + sfx * duck[:, None] * 1.15
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', '48000', '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', out + '.pre.wav'], stdin=subprocess.PIPE); p.communicate(mix.astype(np.float32).tobytes())
    gain = 0
    for _ in range(3):   # settle on -14 LUFS after the limiter
        af = f'volume={gain}dB,alimiter=limit=0.74:attack=3:release=60:level=0'; e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', out + '.pre.wav', '-af', af + ',ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; s = e[e.rindex('Summary'):]; I = float(s.split('I:')[1].split()[0]); gain += -14 - I
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out + '.pre.wav', '-af', f'volume={gain}dB,alimiter=limit=0.74:attack=3:release=60:level=0', '-ar', '48000', '-c:a', 'pcm_s16le', out], check=True); e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', out, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; s = e[e.rindex('Summary'):]; print(sys.argv[1], 'LUFS', s.split('I:')[1].split()[0], 'TP', s.split('Peak:')[1].split()[0], 'vo/sfx rms %.3f %.3f' % (.16, np.sqrt(((sfx * duck[:, None]) ** 2).mean())))
main(sys.argv[2], sys.argv[3], float(sys.argv[4]), sys.argv[5])
