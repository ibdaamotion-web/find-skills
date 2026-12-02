"""Synthesize a large stone-hall impulse response (Haram-style): 45 ms pre-delay,
early reflections, band-dependent decay (lows ~3.4 s, highs ~1.2 s). Usage: python3 make_ir.py ir.wav [--rt 3.0 --predelay 0.045]  (voice notes: --rt 3.6 --predelay 0.06)"""
import sys, wave
import numpy as np
from numpy.fft import rfft, irfft, rfftfreq
import argparse
ap = argparse.ArgumentParser(); ap.add_argument("out"); ap.add_argument("--rt", type=float, default=3.0, help="mid-band RT60 seconds")
ap.add_argument("--predelay", type=float, default=0.045); A = ap.parse_args()
sr, T = 44100, A.rt * 1.4 + 0.3
n = int(sr * T); t = np.arange(n) / sr
def channel(seed):
    r = np.random.default_rng(seed); noise = r.standard_normal(n); out = np.zeros(n)
    f = rfftfreq(n, 1 / sr)
    for lo, hi, rt in [(0, 250, A.rt * 1.13), (250, 1500, A.rt), (1500, 5000, A.rt * .77), (5000, 22050, A.rt * .4)]:
        F = rfft(noise); F[(f < lo) | (f >= hi)] = 0
        out += irfft(F, n) * np.exp(-6.91 * t / rt)
    pre = int(A.predelay * sr); out = np.concatenate([np.zeros(pre), out])[:n]
    peak = np.abs(out).max()
    for d, g in [(0.021, .5), (0.037, .4), (0.058, .35), (0.083, .3), (0.12, .22), (0.17, .18), (0.26, .12)]:
        out[int((d + r.uniform(-.004, .004)) * sr)] += g * r.choice([-1, 1]) * peak
    return out * np.clip(t / 0.08, 0, 1) ** 0.5
L, R = channel(1), channel(2); st = np.stack([L, R], 1) / max(abs(L).max(), abs(R).max()) * 0.9
w = wave.open(A.out, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
w.writeframes((st * 32767).astype("<i2").tobytes()); w.close()
