"""Prepare the background still: 1080x1920 fit, light sharpen, optional sky extension,
night grade (cool shadows, warm lights), bloom layer from the light sources.
Usage: python3 grade_background.py bg.jpg outdir [--shift 80]
Writes outdir/base.npy, outdir/bloom.npy, outdir/graded.png (static look preview)."""
import argparse, os
import cv2, numpy as np
ap = argparse.ArgumentParser(); ap.add_argument("bg"); ap.add_argument("out")
ap.add_argument("--thresh", type=float, default=0.45, help="bloom threshold (raise for bright sand/sky)")
ap.add_argument("--gain", type=float, default=1.0, help="bloom strength (0.4-0.6 for already-glowing AI images)")
ap.add_argument("--fit-width", action="store_true", help="scale to 1080 wide and extend the top with a blurred, darkened continuation (portrait images taller than 9:16)")
ap.add_argument("--shift", type=int, default=0, help="px of mirrored sky added on top (bottom is cropped)")
a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
W, H = 1080, 1920
im = cv2.imread(a.bg); h, w = im.shape[:2]
if a.fit_width and h * W / w < H:
    ih = round(h * W / w); im = cv2.resize(im, (W, ih), interpolation=cv2.INTER_LANCZOS4); N = H - ih
    top = cv2.GaussianBlur(cv2.resize(im[:max(8, ih // 25)], (W, N + 40)), (0, 0), 30)[:N].astype(np.float32)
    top *= np.linspace(0.45, 1, N)[:, None, None]; seam = np.linspace(0, 1, 40)[:, None, None]
    im = np.vstack([top.astype(np.uint8), im]); im[N:N + 40] = (top[-1:] * (1 - seam) + im[N:N + 40] * seam).astype(np.uint8)
else:
    sc = max(W / w, H / h); im = cv2.resize(im, (round(w * sc), round(h * sc)), interpolation=cv2.INTER_LANCZOS4)
    y0 = (im.shape[0] - H) // 2; x0 = (im.shape[1] - W) // 2; im = im[y0:y0 + H, x0:x0 + W]
bl = cv2.GaussianBlur(im, (0, 0), 1.2); im = cv2.addWeighted(im, 1.5, bl, -0.5, 0)
if a.shift: im = np.vstack([im[0:a.shift][::-1], im[:H - a.shift]])
im = im.astype(np.float32) / 255
lum = im.mean(2, keepdims=True)
sh = np.clip(1 - lum * 3, 0, 1); im = im * (1 - 0.25 * sh) + sh * 0.25 * im * np.array([1.15, 0.95, 0.85])  # BGR cool shadows
hi = np.clip((lum - 0.35) / 0.5, 0, 1); im = np.clip(im * (1 + 0.25 * hi * np.array([0.75, 1.0, 1.25])), 0, 1)  # warm lights
mask = np.clip((im.max(2, keepdims=True) - a.thresh) / (1 - a.thresh), 0, 1) * im
bloom = cv2.GaussianBlur(mask, (0, 0), 6) * 0.9 + cv2.GaussianBlur(mask, (0, 0), 22) * 0.6 + cv2.GaussianBlur(mask, (0, 0), 60) * 0.5
bloom = np.clip(a.gain * bloom * np.array([0.8, 0.95, 1.15]), 0, 1)
np.save(f"{a.out}/base.npy", (im * 255).astype(np.uint8)); np.save(f"{a.out}/bloom.npy", (bloom * 255).astype(np.uint8))
out = 1 - (1 - im) * (1 - bloom)
y, x = np.mgrid[0:H, 0:W]; v = np.clip(1 - 0.35 * (((x - 540) / 700) ** 2 + ((y - 1000) / 1150) ** 2), 0.55, 1)
cv2.imwrite(f"{a.out}/graded.png", (np.clip(out * v[..., None], 0, 1) * 255).astype(np.uint8))
