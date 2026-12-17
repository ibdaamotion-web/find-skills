"""Align the recorded VO to the script words (natural speed, no edits besides trimming).

python3 -I tools/align.py refs/vo/vo_v1.wav
Writes: build/vo.wav (48 kHz mono, head/tail trimmed) and build/timeline.json
  {source:'vo', fps, pre, vo_dur, dur, lines:[{i, s, e, w:[[s, e, word], ...]}]}   (film seconds = VO seconds + pre)
"""
import difflib
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
BUILD = ROOT / 'build'
PRE, HOLD, FPS, SR = 0.8, 2.2, 30, 48000
HOP = int(0.01 * SR)


def load(p, sr):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(sr), '-af', 'aresample=resampler=soxr',
                          '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def db_env(a):
    n = len(a) // HOP
    return 20 * np.log10(np.sqrt((a[:n * HOP].reshape(n, HOP) ** 2).mean(1) + 1e-12))


DIAC = re.compile('[\u064B-\u0652\u0670\u0640]')
TR = str.maketrans('أإآٱىةؤئ', 'اااايهوي')


def base(w):
    return re.sub(r'[^\w]', '', DIAC.sub('', w).translate(TR))


def main():
    src = sys.argv[1]
    sc = json.loads((BUILD / 'script.json').read_text(encoding='utf-8'))
    ref = [(li, k, w) for li, ln in enumerate(sc['lines']) for k, w in enumerate(ln['words'])]

    x = load(src, SR)
    db = db_env(x)
    thr = max(-50.0, float(np.percentile(db, 95)) - 34)
    loud = np.where(db > thr)[0]
    a0, a1 = max(0, loud[0] - 4) * HOP, min(len(x), (loud[-1] + 20) * HOP)
    x = x[a0:a1]
    db = db_env(x)
    sil = db < thr

    from faster_whisper import WhisperModel
    x16 = load(src, 16000)[int(a0 / SR * 16000):int(a1 / SR * 16000)]
    model = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8')
    segs, _ = model.transcribe(x16, language='ar', beam_size=5, word_timestamps=True, vad_filter=False,
                               initial_prompt=' '.join(w for _, _, w in ref))
    asr = [(w.word.strip(), float(w.start), float(w.end)) for s in segs for w in s.words if w.word.strip()]
    print('ASR:', ' '.join(w for w, _, _ in asr))

    ra, aa = [base(w) for _, _, w in ref], [base(w) for w, _, _ in asr]
    tim = [None] * len(ra)
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, ra, aa, autojunk=False).get_opcodes():
        if op == 'equal' or (op == 'replace' and i2 - i1 == j2 - j1):
            for k in range(i2 - i1):
                tim[i1 + k] = asr[j1 + k][1:]
        elif op == 'replace':
            s0, e0 = asr[j1][1], asr[j2 - 1][2]
            L = [max(1, len(ra[i])) for i in range(i1, i2)]
            c = s0
            for k, i in enumerate(range(i1, i2)):
                d = (e0 - s0) * L[k] / sum(L)
                tim[i] = (c, c + d)
                c += d
    miss = sum(t is None for t in tim)
    lens = [max(1, len(p)) for p in ra]
    i = 0
    while i < len(tim):
        if tim[i] is None:
            j = i
            while j < len(tim) and tim[j] is None:
                j += 1
            tot = sum(lens[i:j])
            left = tim[i - 1][1] if i else None
            right = tim[j][0] if j < len(tim) else None
            left = right - 0.07 * tot if left is None else left
            right = left + 0.07 * tot if right is None else right
            c = left
            for k in range(i, j):
                d = (right - left) * lens[k] / tot
                tim[k] = (c, c + d)
                c += d
            i = j
        else:
            i += 1
    for k in range(1, len(tim)):
        if tim[k][0] < tim[k - 1][0]:
            tim[k] = (tim[k - 1][0] + 0.01, max(tim[k][1], tim[k - 1][0] + 0.02))

    S = lambda k: sil[min(k, len(sil) - 1)]

    def snap(s, e):  # whisper glues pauses onto word edges: pull them to the speech
        a, b = int(s / 0.01), int(e / 0.01)
        # a real pause (>= 0.12 s) inside the word's span: start after it, or end before it
        k = a
        while k < b:
            if not S(k):
                k += 1
                continue
            j = k
            while j < b and S(j):
                j += 1
            if j - k >= 12 and b - a > 16:
                if k - a < b - j:
                    a = j
                else:
                    b = k
                    break
            k = j
        while a < b - 4 and S(a):
            a += 1
        while b > a + 4 and S(b - 1):
            b -= 1
        return a * 0.01, b * 0.01

    tim = [snap(s, e) for s, e in tim]
    lines = []
    for li, ln in enumerate(sc['lines']):
        ws = [[round(tim[n][0] + PRE, 3), round(tim[n][1] + PRE, 3), w] for n, (l2, k, w) in enumerate(ref) if l2 == li]
        lines.append({'i': li, 's': ws[0][0], 'e': ws[-1][1], 'w': ws})
    vo_dur = len(x) / SR
    tl = {'source': 'vo', 'fps': FPS, 'pre': PRE, 'vo_dur': round(vo_dur, 3), 'dur': round(lines[-1]['e'] + HOLD, 3), 'lines': lines}
    (BUILD / 'timeline.json').write_text(json.dumps(tl, ensure_ascii=False, indent=1), encoding='utf-8')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', str(BUILD / 'vo.wav')],
                   input=x.astype(np.float32).tobytes(), check=True)
    print(f'unmatched {miss}/{len(ra)}; VO {vo_dur:.2f} s; film {tl["dur"]} s')
    for ln in lines:
        print(f"L{ln['i']:02d} {ln['s']:6.2f}-{ln['e']:6.2f}  {sc['lines'][ln['i']]['text']}")


if __name__ == '__main__':
    main()
