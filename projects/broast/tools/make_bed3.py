#!/usr/bin/env python3
"""Bed v2: nasheed-style daf + riq/claps + kitchen texture, riser into the ribbon cut, crowd on the end card (ElevenLabs SFX)."""
import subprocess, numpy as np, sys, os
SR = 48000; DUR = float(os.environ.get('DUR', 63.6)); E = sys.argv[1]; OUT = sys.argv[2]
def load(f):
    a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(E, f), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
    return a.reshape(-1, 2).copy()
def rms(x): return float(np.sqrt((x ** 2).mean()) + 1e-9)
def loop(x, length, a=0.15, b=0.15, xf=0.25):
    x = x[int(a * SR):len(x) - int(b * SR)]; n = int(xf * SR); out = x.copy()
    ramp = np.linspace(0, 1, n)[:, None]
    while len(out) < length:
        out = np.concatenate([out[:-n], out[-n:] * (1 - ramp) + x[:n] * ramp, x[n:]])
    return out[:length]
N = int(DUR * SR); bed = np.zeros((N, 2))
def put(x, t0, t1, g, fin=0.15, fout=0.25):
    i, j = int(t0 * SR), min(N, int(t1 * SR)); seg = x[:j - i] * g
    k = int(fin * SR); seg[:k] *= np.linspace(0, 1, k)[:, None][:len(seg[:k])]
    k = int(fout * SR); seg[-k:] *= np.linspace(1, 0, k)[:, None][-len(seg[-k:]):]
    bed[i:i + len(seg)] += seg
daf = load("daf_soft.mp3"); daf /= rms(daf); riq = load("riq_soft.mp3"); riq /= rms(riq)
kit = load("kitchen.mp3"); kit /= rms(kit); riser = load("riser.mp3"); riser /= rms(riser); crowd = load("crowd.mp3"); crowd /= rms(crowd)
D = loop(daf, N); Q = loop(riq, N); K = loop(kit, N)
put(D[int(1.9 * SR):], 1.9, 16.85, 1.0, 0.6)            # daf enters on the logo break
put(D[int(17.4 * SR):], 17.4, 44.7, 1.0, 0.3)           # silence before the lava crash, back on the hit
put(K[int(7.8 * SR):], 7.8, 40.0, 0.5, 0.4, 0.4)         # kitchen texture under the food
put(Q[int(40.0 * SR):], 40.0, 44.7, 0.35, 0.4)           # riq joins on the family meals
put(riser[:int(3.2 * SR)], 46.4 - 3.30, 46.4 - 0.10, 0.55, 0.3, 0.25)   # boom lands on the ribbon cut
put(Q[int(46.4 * SR):], 46.4, (DUR - 0.6), 0.3, 0.3, 0.8)       # celebration riq through the end card
put(crowd, 46.45, 46.45 + len(crowd) / SR, 0.75, 0.05, 1.5)
put(D[int(47.8 * SR):], 47.8, (DUR - 0.6), 0.8, 0.05, 0.8)
bed = bed / (np.abs(bed).max() + 1e-9) * 0.89
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", OUT], input=bed.astype(np.float32).tobytes(), check=True)
print("bed2 ->", OUT)
