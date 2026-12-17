"""Tighten VO pauses, keep the hook dramatic, gentle tempo on the rest; output edited VO + remapped word timings."""
import numpy as np, subprocess, json, sys, os
SR = 48000
T = float(os.environ.get("TEMPO", "1.15"))
src, words_in, out_wav, out_json = sys.argv[1:5]

def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-af", "aresample=resampler=soxr", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()

x = load(src); hop = int(0.01 * SR); n = len(x) // hop
db = 20 * np.log10(np.sqrt(np.array([np.mean(x[i*hop:(i+1)*hop] ** 2) for i in range(n)]) + 1e-12))
sil = db < -42
# silence runs >= 0.20 s
runs, i = [], 0
while i < n:
    if sil[i]:
        j = i
        while j < n and sil[j]: j += 1
        if (j - i) * 0.01 >= 0.20 or i == 0 or j == n: runs.append((i * 0.01, j * 0.01))
        i = j
    else: i += 1
# speech chunks between silences (padded)
chunks, prev = [], 0.0
for a, b in runs:
    if a > prev: chunks.append([prev, a])
    prev = b
if prev < n * 0.01: chunks.append([prev, n * 0.01])
chunks = [[max(0, a - 0.025), min(len(x) / SR, b + 0.04)] for a, b in chunks]

def minima(t, w=0.15):
    a, b = int((t - w) / 0.01), int((t + w) / 0.01)
    return (a + int(np.argmin(db[a:b]))) * 0.01

W = json.load(open(words_in, encoding="utf-8"))
HOOK_T = 3.75                            # original time where the explosion gap ends the hook
HOOK_END = sum(1 for a, b in chunks if b <= HOOK_T)
def gap_after(k, orig):
    t = chunks[k][1]
    if t <= HOOK_T:
        if 3.2 < t <= HOOK_T: return 0.95  # explosion after صحتك
        if 1.2 < t < 1.6: return 0.45      # نقطة واحدة ... بتحكي
        return orig                        # keep natural micro-pauses inside the hook
    if 7.4 < t < 7.9: return 0.45          # before the URL slam
    if t > 69.0: return 0.40               # slogan breathes
    return 0.36 if orig >= 0.55 else 0.28 if orig >= 0.40 else 0.21

def fade(seg, ms=8):
    k = int(ms / 1000 * SR); seg = seg.copy()
    if len(seg) > 2 * k: seg[:k] *= np.linspace(0, 1, k); seg[-k:] *= np.linspace(1, 0, k)
    return seg

def rubber(seg, tempo):
    if abs(tempo - 1) < 1e-6: return seg
    p = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af",
                        f"rubberband=tempo={tempo}:pitchq=quality:formant=preserved:transients=crisp", "-f", "f32le", "-"],
                       input=seg.tobytes(), capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.float32).copy()

hook, post, mapping = [], [], []         # mapping: (orig_a, orig_b, new_a, rate)
t_new = 0.0
for k, (a, b) in enumerate(chunks):
    orig_gap = (chunks[k + 1][0] - b) if k + 1 < len(chunks) else 0
    g = gap_after(k, orig_gap) if k + 1 < len(chunks) else 0
    seg = fade(x[int(a * SR):int(b * SR)])
    if k < HOOK_END:
        mapping.append((a, b, t_new, 1.0)); t_new += (b - a) + g
        hook += [seg, np.zeros(int(g * SR), np.float32)]
    else:
        post += [seg, np.zeros(int(g * SR), np.float32)]
post_start_new = t_new
# map post chunks (pre-tempo timeline, then /T)
tp = 0.0
for k in range(HOOK_END, len(chunks)):
    a, b = chunks[k]
    orig_gap = (chunks[k + 1][0] - b) if k + 1 < len(chunks) else 0
    g = gap_after(k, orig_gap) if k + 1 < len(chunks) else 0
    mapping.append((a, b, post_start_new + tp / T, 1 / T)); tp += (b - a) + g
post_sig = rubber(np.concatenate(post), T)
y = np.concatenate(hook + [post_sig])

def remap(t):
    best = None
    for a, b, na, r in mapping:
        if a <= t <= b: return na + (t - a) * r
        d = min(abs(t - a), abs(t - b))
        if best is None or d < best[0]: best = (d, na + (min(max(t, a), b) - a) * r)
    return best[1]

out = []
for w in W:
    s, e = remap(w["s"]), remap(w["e"])
    ov = [max(0.0, min(w["e"], cb) - max(w["s"], ca)) for ca, cb, na, r in mapping]
    k = int(np.argmax(ov))
    if ov[k] > 0 and w["s"] < mapping[k][0]:      # word really starts at the chunk onset
        s = mapping[k][2]
    out.append({"w": w["w"], "s": round(s, 3), "e": round(max(e, s + 0.05), 3)})
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s24le", out_wav], input=y.astype(np.float32).tobytes(), check=True)
json.dump({"duration": round(len(y) / SR, 3), "tempo": T, "hook_end": round(post_start_new, 3), "words": out}, open(out_json, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print(f"chunks={len(chunks)} in={len(x)/SR:.2f}s out={len(y)/SR:.2f}s hook_end={post_start_new:.2f}s")
