"""Cut the customer comment (only the comment) out of each review flyer.

All 20 flyers (refs/review_NN.jpg, 1280x1280) share one template: background,
speech bubble, decorative heart, the man with the phone. Only the pasted
Facebook comment changes. So:
  template = per-pixel median of the 20 flyers, spread = how much a pixel varies;
  comment ink = pixels that differ from the template;
  template decor (bubble edge, shadow, heart) = non-white template pixels that
  are the same in every flyer -> painted white inside the crop.
The comment itself (text, avatar, emoji, icons) is copied as is.

Run: python3 -I tools/crop_comments.py
Out: build/comments/cNN.png + build/comments/index.json
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'refs', ROOT / 'build' / 'comments'
REGION = (0, 360, 1010, 905)   # where the bubble sits in the template (x0, y0, x1, y1)
PAD = 34                        # white margin around the comment (px, after scaling)
SCALE = 1.25                    # upsample a little so the text stays crisp when shown large


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    files = sorted(SRC.glob('review_*.jpg'))
    stack = np.stack([np.asarray(Image.open(f).convert('RGB')).astype(np.int16) for f in files])
    tmpl = np.median(stack, axis=0)
    spread = np.percentile(np.abs(stack - tmpl).max(axis=3), 75, axis=0)
    decor = (tmpl.min(axis=2) < 248) & (spread < 18)
    x0, y0, x1, y1 = REGION
    index = []
    for f, a in zip(files, stack):
        n = int(f.stem.split('_')[1])
        diff = np.abs(a - tmpl).max(axis=2)
        ink = diff > 42
        ink[:y0] = ink[y1:] = False
        ink[:, :x0] = ink[:, x1:] = False
        lab, _ = ndimage.label(ndimage.binary_dilation(ink, iterations=5))
        good = np.zeros_like(ink)
        for k, sl in enumerate(ndimage.find_objects(lab), start=1):
            comp = (lab[sl] == k) & ink[sl]
            if comp.sum() >= 30:
                good[sl] |= comp
        ys, xs = np.nonzero(good)
        cx0, cy0, cx1, cy1 = xs.min(), ys.min(), xs.max(), ys.max()
        out = a.copy()
        same = diff < 36
        out[decor & same] = 255                       # template decor, not part of the comment
        crop = Image.fromarray(out.clip(0, 255).astype(np.uint8)).crop((cx0, cy0, cx1 + 1, cy1 + 1))
        w, h = crop.size
        crop = crop.resize((round(w * SCALE), round(h * SCALE)), Image.LANCZOS)
        card = Image.new('RGB', (crop.width + 2 * PAD, crop.height + 2 * PAD), 'white')
        card.paste(crop, (PAD, PAD))
        dst = OUT / f'c{n:02d}.png'
        card.save(dst, optimize=True)
        index.append({'id': n, 'file': f'comments/{dst.name}', 'w': card.width, 'h': card.height,
                      'src': [int(cx0), int(cy0), int(cx1), int(cy1)]})
        print(f'{n:02d} comment {cx0},{cy0}-{cx1},{cy1} -> {card.width}x{card.height}')
    (OUT / 'index.json').write_text(json.dumps(index, indent=1))


if __name__ == '__main__':
    main()
