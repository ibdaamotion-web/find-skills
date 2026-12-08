"""Cut a 3x2 collage (white borders) into 6 panels: python3 cutpanels.py 11 -> images/11-00..05.png"""
import sys, pathlib, numpy as np
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parent.parent
def runs(prof, thr):
    w = prof > thr; out = []; i = 0
    while i < len(w):
        if w[i]:
            j = i
            while j < len(w) and w[j]: j += 1
            out.append((i, j)); i = j
        else: i += 1
    return out
for v in sys.argv[1:]:
    im = Image.open(ROOT / f"collage3/{v}.png").convert("RGB"); a = np.asarray(im).astype(float)
    H, W = a.shape[:2]; white = (a.min(2) > 225)
    cx = runs(white.mean(0), 0.9); cy = runs(white.mean(1), 0.9)
    def gaps(rs, n, L):
        inner = [r for r in rs if r[0] > L * 0.15 and r[1] < L * 0.85]
        edges = [0] + [x for r in inner for x in r] + [L]
        segs = [(edges[k], edges[k + 1]) for k in range(0, len(edges), 2)]
        segs = [s for s in segs if s[1] - s[0] > L / (n * 2)]
        if len(segs) != n: segs = [(int(L * k / n), int(L * (k + 1) / n)) for k in range(n)]
        return segs
    xs, ys = gaps(cx, 3, W), gaps(cy, 2, H)
    k = 0
    for y0, y1 in ys:
        for x0, x1 in xs:
            p = im.crop((x0, y0, x1, y1)); pa = np.asarray(p)
            # trim residual white edge
            m = 6; p = p.crop((m, m, p.width - m, p.height - m))
            p.save(ROOT / f"images/{v}-{k:02d}.png"); k += 1
    print(v, xs, ys, p.size)
