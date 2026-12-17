#!/usr/bin/env python3
"""Fit a NEW voice-over to the promo at its natural speed (no tempo change).
- trims head/tail silence, keeps natural pauses (caps only pauses > 1.1 s to 0.85 s),
  guarantees a ~1.0 s explosion gap after «صحتك»;
- word-aligns the new read to the reference script tokens (build/timeline.json 'text'),
  so every visual cue keeps its index and simply moves to the new time;
- writes vo/vo_edit.wav + build/timeline.json (old ones kept once as *_fast.*).
usage: python3 tools/retime.py NEW_VO [--out DIR]   (--out: dry run, writes DIR/vo_edit.wav + DIR/timeline.json)"""
import sys, os, re, json, shutil, subprocess, difflib
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR, PRE, FPS, HOLD = 48000, 0.6, 30, 2.0
args = sys.argv[1:]; SRC = args[0]
DRY = args[args.index('--out') + 1] if '--out' in args else None
TLP = f'{ROOT}/build/timeline_fast.json' if os.path.exists(f'{ROOT}/build/timeline_fast.json') else f'{ROOT}/build/timeline.json'
REF = json.load(open(TLP, encoding='utf-8'))['text']

def load(p, sr):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(sr), '-af', 'aresample=resampler=soxr', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()
HOP = int(0.01 * SR)
def db_env(a):
    n = len(a) // HOP; return 20 * np.log10(np.sqrt((a[: n * HOP].reshape(n, HOP) ** 2).mean(1) + 1e-12))

# ---- trim head / tail ----
x = load(SRC, SR); db = db_env(x); THR = max(-50.0, float(np.percentile(db, 95)) - 34)
loud = np.where(db > THR)[0]; a0 = max(0, loud[0] - 5) * HOP; a1 = min(len(x), (loud[-1] + 25) * HOP)
x = x[a0:a1]; db = db_env(x)
sil = db < THR
for k in range(1, len(sil) - 4):                      # close tiny blips (< 40 ms) inside pauses
    if not sil[k] and sil[k - 1] and sil[k:k + 5].any():
        j = k
        while j < len(sil) and not sil[j]: j += 1
        if j - k <= 4: sil[k:j] = True
runs, i = [], 0
while i < len(sil):
    if sil[i]:
        j = i
        while j < len(sil) and sil[j]: j += 1
        if (j - i) * 0.01 >= 0.10: runs.append((i * 0.01, j * 0.01))
        i = j
    else: i += 1

# ---- transcribe with word timestamps ----
from faster_whisper import WhisperModel
x16 = load(SRC, 16000)[int(a0 / SR * 16000): int(a1 / SR * 16000)]
model = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8')
segs, _ = model.transcribe(x16, language='ar', beam_size=5, word_timestamps=True, vad_filter=False, initial_prompt=' '.join(REF))
ASR = [(w.word.strip(), float(w.start), float(w.end)) for s in segs for w in s.words if w.word.strip()]

# ---- normalise + split URL pieces, then align ----
DIAC = re.compile('[\u064B-\u0652\u0670\u0640]'); TR = str.maketrans('أإآٱىةؤئ٠١٢٣٤٥٦٧٨٩', 'اااايهوي0123456789')
def base(w): return re.sub(r'[^\w]', '', DIAC.sub('', w.lower()).translate(TR))
def pieces(w):
    b = base(w).replace('emtiaz', 'امتياز')
    if any(k in b for k in ('امتياز', 'دوت', 'com', 'كوم', 'lab', 'لاب')):
        for k, v in (('دوت', ' '), ('com', ' com '), ('كوم', ' com '), ('lab', ' lab '), ('لاب', ' lab '), ('امتياز', ' امتياز ')): b = b.replace(k, v)
        return b.split()
    return [b] if b else []
rsub = [(i, p) for i, w in enumerate(REF) for p in pieces(w)]
asub = []
for w, s, e in ASR:
    ps = pieces(w); tot = sum(len(p) for p in ps) or 1; c = s
    for p in ps: d = (e - s) * len(p) / tot; asub.append((p, c, c + d)); c += d
ra, aa = [p for _, p in rsub], [p for p, _, _ in asub]
tim, exact = [None] * len(rsub), 0
for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, ra, aa, autojunk=False).get_opcodes():
    if op == 'equal' or (op == 'replace' and i2 - i1 == j2 - j1):
        for k in range(i2 - i1): tim[i1 + k] = asub[j1 + k][1:]
        exact += (i2 - i1) if op == 'equal' else 0
    elif op == 'replace':
        s0, e0 = asub[j1][1], asub[j2 - 1][2]; L = [len(ra[i]) for i in range(i1, i2)]; c = s0
        for k, i in enumerate(range(i1, i2)): d = (e0 - s0) * L[k] / sum(L); tim[i] = (c, c + d); c += d
missing = sum(t is None for t in tim)
lens = [max(1, len(p)) for p in ra]; i = 0
while i < len(tim):                                   # interpolate unmatched tokens by length
    if tim[i] is None:
        j = i
        while j < len(tim) and tim[j] is None: j += 1
        tot = sum(lens[i:j]); left = tim[i - 1][1] if i else None; right = tim[j][0] if j < len(tim) else None
        left = right - 0.07 * tot if left is None else left; right = left + 0.07 * tot if right is None else right; c = left
        for k in range(i, j): d = (right - left) * lens[k] / tot; tim[k] = (c, c + d); c += d
        i = j
    else: i += 1
for k in range(1, len(tim)):                          # monotonic
    if tim[k][0] < tim[k - 1][0]: tim[k] = (tim[k - 1][0] + 0.01, max(tim[k][1], tim[k - 1][0] + 0.02))
W = [[None, None] for _ in REF]; lab_s = None
for (ri, p), t in zip(rsub, tim):
    if W[ri][0] is None: W[ri][0] = t[0]
    W[ri][1] = t[1]
    if ri == 11 and p == 'lab': lab_s = t[0]
def snap(s, e):                                       # whisper glues pauses onto words: move edges to the speech
    for a, b in runs:
        if b <= s or a >= e: continue
        L = e - s
        if b < e - 0.06 and (a <= s + 0.05 or a - s < min(0.25, 0.35 * L)): s = b - 0.02      # pause at the head
        elif a > s + 0.06 and (b >= e - 0.05 or e - b < min(0.25, 0.35 * L)): e = a + 0.03    # pause at the tail
    return s, e
W = [list(snap(s, e)) for s, e in W]
def split_dip(s, e, frac=0.64, w=0.1):                # boundary inside a merged token: quietest 10 ms near frac
    est = s + (e - s) * frac; lo, hi = int(max(s + 0.15, est - w) / 0.01), int(min(e - 0.08, est + w) / 0.01)
    return (lo + int(np.argmin(db[lo:hi]))) * 0.01 if hi > lo else est
lab_s = split_dip(W[11][0], W[11][1])
if abs(W[105][1] - W[106][0]) < 0.03:                 # CTA "امتياز|lab" came as one token
    b = split_dip(W[105][0], W[106][1]); W[105][1] = W[106][0] = b

# ---- pause edits (natural speed kept) ----
e4, s5 = W[4][1], W[5][0]
cand = [r for r in runs if r[1] > e4 - 0.15 and r[0] < s5 + 0.15]
g = max(cand, key=lambda r: r[1] - r[0]) if cand else (e4, e4)
edits = [((g[0] + g[1]) / 2, 1.0 - (g[1] - g[0]))] if g[1] - g[0] < 1.0 else []
for a, b in runs:
    if b - a > 1.1 and not (a <= (g[0] + g[1]) / 2 <= b): edits.append(((a + b) / 2 - (b - a - 0.85) / 2, -(b - a - 0.85)))
edits.sort()
def apply(x):
    out, pos = [], 0
    for t, d in edits:
        k = int(t * SR); out.append(x[pos:k])
        if d > 0: out.append(np.zeros(int(d * SR), np.float32)); pos = k
        else: pos = k + int(-d * SR)
    out.append(x[pos:]); return np.concatenate(out)
def remap(t):
    sh = 0.0
    for te, d in edits:
        if d > 0: sh += d if t >= te else 0
        elif t >= te - d: sh += d
        elif t > te: sh -= t - te
    return t + sh
y = apply(x); vo_dur = len(y) / SR
Wf = [[round(remap(s) + PRE, 3), round(remap(e) + PRE, 3)] for s, e in W]
lab1 = round(remap(lab_s) + PRE, 3); dur = round(PRE + vo_dur + HOLD, 2)
TLN = {'pre': PRE, 'dur': dur, 'fps': FPS, 'vo_dur': round(vo_dur, 3), 'w': Wf, 'lab1': lab1, 'text': REF}

# ---- write ----
if DRY: os.makedirs(DRY, exist_ok=True); wav, tlp = f'{DRY}/vo_edit.wav', f'{DRY}/timeline.json'
else:
    wav, tlp = f'{ROOT}/vo/vo_edit.wav', f'{ROOT}/build/timeline.json'
    for a, b in ((wav, f'{ROOT}/vo/vo_edit_fast.wav'), (tlp, f'{ROOT}/build/timeline_fast.json')):
        if os.path.exists(a) and not os.path.exists(b): shutil.copy(a, b)
    json.dump({'asr': ASR, 'edits': edits, 'trim': [a0 / SR, a1 / SR]}, open(f'{ROOT}/vo/words_v2.json', 'w', encoding='utf-8'), ensure_ascii=False)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s24le', wav], input=y.astype(np.float32).tobytes(), check=True)
json.dump(TLN, open(tlp, 'w', encoding='utf-8'), ensure_ascii=False)
print(f'VO {vo_dur:.2f}s -> film {dur:.2f}s | asr words {len(ASR)} | exact {exact}/{len(rsub)} | interpolated {missing} | edits {[(round(t, 2), round(d, 2)) for t, d in edits]}')
print(f'IMPACT {Wf[4][1]}  URL {Wf[11][0]}/{lab1}/{Wf[12][0]}  CTA {Wf[102][0]}  last {Wf[-1][1]}')
