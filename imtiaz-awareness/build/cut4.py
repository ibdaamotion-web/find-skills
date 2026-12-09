"""Cut 2x2 collages (white gutters, 9:16): python3 cut4.py 11 -> images/11-p01..p12.png (A=1-4, B=5-8, C=9-12), each 941x1672."""
import sys, pathlib, numpy as np
from PIL import Image, ImageFilter
ROOT = pathlib.Path(__file__).resolve().parent.parent
def split(prof, L):
    w = prof > 0.85; c = int(L / 2); r = range(int(L * 0.35), int(L * 0.65))
    xs = [i for i in r if w[i]]
    if not xs: return [(0, c), (c, L)]
    a, b = min(xs), max(xs) + 1
    lo = 0
    while lo < L * 0.1 and w[lo]: lo += 1
    hi = L
    while hi > L * 0.9 and w[hi - 1]: hi -= 1
    return [(lo, a), (b, hi)]
for v in sys.argv[1:]:
    k = 0
    for g in "ABC":
        f = next((p for p in (ROOT / "collage4").glob(f"{v}-{g}.*")), None)
        if not f: print("missing", v, g); k += 4; continue
        im = Image.open(f).convert("RGB"); a = np.asarray(im); white = a.min(2) > 225
        xs, ys = split(white.mean(0), im.width), split(white.mean(1), im.height)
        for y0, y1 in ys:
            for x0, x1 in xs:
                k += 1; p = im.crop((x0 + 6, y0 + 6, x1 - 6, y1 - 6)); w, h = p.size; tw = int(h * 941 / 1672)
                if tw <= w: p = p.crop(((w - tw) // 2, 0, (w - tw) // 2 + tw, h))
                else: th = int(w * 1672 / 941); p = p.crop((0, (h - th) // 2, w, (h - th) // 2 + th))
                p.resize((941, 1672), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.5, 50, 2)).save(ROOT / f"images/{v}-p{k:02d}.png")
        print(v, g, im.size, xs, ys)
