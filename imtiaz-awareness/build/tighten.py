"""Remove dead air from a VO: python3 tighten.py v1  -> vo/v1.tight.wav + vo/v1.map.json
Every pause longer than MAXP is shortened to KEEP seconds (12 ms crossfade). The map lets
spec times written against the original VO be moved onto the tightened one."""
import sys, json, wave, subprocess, re, pathlib, numpy as np
ROOT = pathlib.Path(__file__).resolve().parent.parent
import os
MAXP, KEEP, XF = 0.30, float(os.environ.get('KEEP', 0.24)), 0.012
TEMPO = float(os.environ.get('TEMPO', 1.0))
v = sys.argv[1]; src = ROOT / f"vo/{v}.wav"
log = subprocess.run(["ffmpeg", "-i", str(src), "-af", "silencedetect=noise=-35dB:d=0.22", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
with wave.open(str(src)) as w:
    sr, ch, sw = w.getframerate(), w.getnchannels(), w.getsampwidth()
    a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).reshape(-1, ch).astype(np.float32)
dur = len(a) / sr
cuts = []  # (start, end) of audio removed, centred in the pause
for s, e in zip(st, en):
    d = e - s
    if d > MAXP and s > 0.05:
        mid = (s + e) / 2
        cuts.append((mid - (d - KEEP) / 2, mid + (d - KEEP) / 2))
segs, t = [], 0.0
for c0, c1 in cuts: segs.append((t, c0)); t = c1
segs.append((t, dur))
xf = int(XF * sr); out = []
for i, (s0, s1) in enumerate(segs):
    piece = a[int(s0 * sr):int(s1 * sr)].copy()
    if i > 0: piece[:xf] *= np.linspace(0, 1, xf)[:, None]
    if i < len(segs) - 1: piece[-xf:] *= np.linspace(1, 0, xf)[:, None]
    out.append(piece)
y = np.concatenate(out)
with wave.open(str(ROOT / f"vo/{v}.tight.wav"), "wb") as w:
    w.setnchannels(ch); w.setsampwidth(sw); w.setframerate(sr)
    w.writeframes(np.clip(y, -32768, 32767).astype(np.int16).tobytes())
if TEMPO != 1.0:
    tw = ROOT / f"vo/{v}.tight.wav"; tmp = ROOT / f"vo/{v}.tmp.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(tw), "-af", f"atempo={TEMPO}", str(tmp)], check=True); tmp.replace(tw)
json.dump({"cuts": cuts, "dur": len(y) / sr / TEMPO, "scale": 1 / TEMPO}, open(ROOT / f"vo/{v}.map.json", "w"))
print(f"{v}: {dur:.2f}s -> {len(y)/sr:.2f}s, {len(cuts)} pauses shortened")
