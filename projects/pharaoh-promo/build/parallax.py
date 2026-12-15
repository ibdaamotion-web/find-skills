"""2.5D depth-parallax 'living photo' clips from stills (Depth Anything depth maps)."""
import numpy as np, os, sys
from PIL import Image, ImageFilter
from scipy.ndimage import map_coordinates
from concurrent.futures import ProcessPoolExecutor

FPS = 30
ROOT = os.path.dirname(os.path.abspath(__file__)) + '/..'

# name, image, seconds, mode(full|cell), move
CLIPS = [
    ('burger', 'C1-1', 3.5, 'full', 'push'),
    ('latte', 'C1-3', 2.9, 'full', 'orbitL'),
    ('iced', 'C1-6', 2.8, 'full', 'rise'),
    ('feast', 'C1-2', 1.1, 'full', 'push'),
    ('rest', 'C1-5', 1.3, 'full', 'orbitR'),
    ('lava', 'C1-4', 1.6, 'full', 'push'),
    ('watch', 'C2-1', 1.05, 'full', 'orbitL'),
    ('sneak', 'C2-4', 1.05, 'full', 'rise'),
    ('skin', 'C2-2', 0.85, 'full', 'orbitR'),
    ('bout', 'C2-6', 0.85, 'full', 'push'),
    ('expo', 'C2-5', 0.85, 'full', 'orbitL'),
    ('show', 'C2-3', 0.85, 'full', 'push'),
] + [(f'g1_{i}', f'C1-{i}', 3.1, 'cell', ['push', 'orbitL', 'orbitR', 'rise', 'push', 'orbitL'][i - 1]) for i in range(1, 7)] \
  + [(f'g2_{i}', f'C2-{i}', 2.7, 'cell', ['orbitR', 'push', 'orbitL', 'rise', 'push', 'orbitR'][i - 1]) for i in range(1, 7)]


def cam(move, p):
    """returns zoom Z, depth-dolly A, lateral shift (sx, sy) in px-normalized units."""
    e = p * p * (3 - 2 * p)
    if move == 'push':
        return 1.06 + 0.06 * e, 0.10 * e, (0, 0)
    if move == 'orbitL':
        return 1.10, 0.03 + 0.03 * e, (-0.035 + 0.07 * e, 0)
    if move == 'orbitR':
        return 1.10, 0.03 + 0.03 * e, (0.035 - 0.07 * e, 0)
    if move == 'rise':
        return 1.08 + 0.03 * e, 0.05 * e, (0, 0.03 - 0.06 * e)
    raise ValueError(move)


def render(spec):
    name, img, secs, mode, move = spec
    out = f'{ROOT}/build/live/{name}'
    os.makedirs(out, exist_ok=True)
    S = 1920 if mode == 'full' else 916
    src = Image.open(f'{ROOT}/collage/{img}.jpg').convert('RGB').resize((S, S), Image.LANCZOS)
    dep = Image.open(f'{ROOT}/depth/{img}.png').resize((S, S), Image.BICUBIC).filter(ImageFilter.GaussianBlur(S / 300))
    A_ = np.asarray(src).astype(np.float32); D = np.asarray(dep).astype(np.float32) / 255
    if mode == 'full':
        W, H, x0, y0 = 1080, 1920, (S - 1080) / 2, 0
    else:
        W, H, x0, y0 = 916, 680, 0, (916 - 680) / 2
    n = int(round(secs * FPS))
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    px, py = xx + x0, yy + y0
    c = S / 2
    for f in range(n):
        p = f / max(1, n - 1)
        Z, A, (sx, sy) = cam(move, p)
        if mode == 'full': Z -= 0.05
        d = map_coordinates(D, [py, px], order=1, mode='nearest')
        for _ in range(2):
            den = Z * (1 + A * d)
            qx = c + (px - c - sx * S * d) / den
            qy = c + (py - c - sy * S * d) / den
            d = map_coordinates(D, [qy, qx], order=1, mode='nearest')
        den = Z * (1 + A * d)
        qx = c + (px - c - sx * S * d) / den
        qy = c + (py - c - sy * S * d) / den
        fr = np.stack([map_coordinates(A_[..., ch], [qy, qx], order=1, mode='reflect') for ch in range(3)], -1)
        im = Image.fromarray(np.clip(fr, 0, 255).astype(np.uint8))
        if mode == 'cell':
            im = im.resize((458, 340), Image.LANCZOS)
        im.save(f'{out}/{f:04d}.jpg', quality=92)
    return name, n


if __name__ == '__main__':
    sel = sys.argv[1:]
    todo = [c for c in CLIPS if not sel or c[0] in sel]
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(render, todo):
            print(*r, flush=True)
