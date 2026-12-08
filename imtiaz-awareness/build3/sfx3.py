"""Render the SFX track of a series-3 video from the SAME timeline that drives the visuals:
python3 sfx3.py v11 -> html/v11-sfx.wav. Each event: [time, name, {gain, d, i, ...}]."""
import sys, json, wave, pathlib, inspect, numpy as np
import sfxlib3 as L
ROOT = pathlib.Path(__file__).resolve().parent.parent
for vid in sys.argv[1:]:
    spec = json.load(open(ROOT / f"html/{vid}.json"))
    out = np.zeros((int(L.SR * (spec["dur"] + 3)), 2)); cache = {}
    for t, name, kw in spec["sfx"]:
        kw = dict(kw); g = kw.pop("gain", 1.0)
        fn = L.LIB[name]; ok = {k: v for k, v in kw.items() if k in inspect.signature(fn).parameters}
        key = (name, json.dumps(ok, sort_keys=True))
        if key not in cache: cache[key] = fn(**ok)
        x = cache[key] * g; i = int(L.SR * t); n = min(len(x), len(out) - i)
        if n > 0: out[i:i + n] += x[:n]
    out = out[:int(L.SR * spec["dur"])]
    pk = np.abs(out).max()
    if pk > 0.95: out *= 0.95 / pk
    with wave.open(str(ROOT / f"html/{vid}-sfx.wav"), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(L.SR)
        w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())
    print("sfx", vid, len(spec["sfx"]), "events, peak", round(float(pk), 2))
