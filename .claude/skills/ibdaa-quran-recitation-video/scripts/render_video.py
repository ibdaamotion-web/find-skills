"""Render the recitation video: graded still + breathing bloom + twinkling lights + soft falling
light particles + faint top light rays + slow push-in + gold frame (name plaque) + timed Uthmani captions.
Usage: python3 render_video.py --look lookdir --caps caps.json --capdir capsdir --audio final.wav --out out.mp4
       [--frame-y 380] [--fps 30] [--start 0 --dur 0 (0=full)] [--zoom 0.05]"""
import argparse, json, subprocess
import cv2, numpy as np
ap = argparse.ArgumentParser()
for k in ["look", "caps", "capdir", "audio", "out"]: ap.add_argument("--" + k, required=True)
ap.add_argument("--frame-y", type=int, default=380, help="top of frame.png; frame box spans y+30..y+370")
ap.add_argument("--fps", type=int, default=30); ap.add_argument("--start", type=float, default=0)
ap.add_argument("--dur", type=float, default=0); ap.add_argument("--zoom", type=float, default=0.05)
ap.add_argument("--particles", type=int, default=110)
a = ap.parse_args()
W, H = 1080, 1920
base = np.load(f"{a.look}/base.npy").astype(np.float32) / 255
bloom = np.load(f"{a.look}/bloom.npy").astype(np.float32) / 255
caps = json.load(open(a.caps))
total = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.audio],
                             capture_output=True, text=True).stdout)
dur = a.dur or (total - a.start); N = int(dur * a.fps)
def rgba(p):
    c = cv2.imread(p, cv2.IMREAD_UNCHANGED).astype(np.float32); return c[..., :3] / 255, c[..., 3:] / 255
frame = rgba(f"{a.capdir}/frame.png"); FY = a.frame_y
glass = np.zeros((340, 960), np.float32); cv2.rectangle(glass, (0, 0), (959, 339), 1, -1); glass = cv2.GaussianBlur(glass, (0, 0), 3)[..., None]; capimg = [rgba(f"{a.capdir}/c{i:02d}.png") for i in range(len(caps))]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
vign = np.clip(1 - 0.35 * (((xx - 540) / 700) ** 2 + ((yy - 1000) / 1150) ** 2), 0.55, 1)[..., None]
# faint light rays from the top (light falling from the sky)
rays = np.zeros((H, W), np.float32); rng = np.random.default_rng(3)
for _ in range(9):
    x = rng.uniform(150, 930); wdt = rng.uniform(40, 140)
    rays += np.exp(-((xx - x - (yy * rng.uniform(-.08, .08))) / wdt) ** 2) * rng.uniform(.4, 1)
rays = cv2.GaussianBlur(rays * np.clip(1 - yy / 1500, 0, 1) ** 1.6, (0, 0), 25)
rays = (rays / rays.max())[..., None] * np.array([0.55, 0.8, 1.0], np.float32) * 0.07
# twinkle noise keyframes (low-res, interpolated in time)
def noise(seed): return cv2.resize(np.random.default_rng(seed).random((60, 34)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
KEY = 2.5
# particles: soft golden motes slowly falling with sway
P = a.particles; pr = np.random.default_rng(11)
px, py = pr.uniform(0, W, P), pr.uniform(-H, H, P); vy = pr.uniform(18, 60, P); sw = pr.uniform(8, 30, P)
ph = pr.uniform(0, 6.28, P); size = pr.choice([3, 5, 7, 11, 17], P, p=[.35, .3, .2, .1, .05]); br = pr.uniform(.25, .9, P)
sprites = {}
for s in set(size.tolist()):
    k = s * 4 + 1; g = cv2.getGaussianKernel(k, s * 0.6); spr = (g @ g.T); spr /= spr.max()
    sprites[s] = spr[..., None].astype(np.float32) * np.array([0.6, 0.85, 1.0], np.float32)
ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(a.fps),
                       "-i", "-", "-ss", str(a.start), "-t", str(dur), "-i", a.audio, "-map", "0:v", "-map", "1:a",
                       "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-profile:v", "high",
                       "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", "-shortest", a.out], stdin=subprocess.PIPE)
nA = nB = None; kidx = -1
for f in range(N):
    t = a.start + f / a.fps
    i = int(t // KEY)
    if i != kidx: nA, nB, kidx = noise(i), noise(i + 1), i
    u = (t / KEY) - i; u = u * u * (3 - 2 * u); tw = (nA * (1 - u) + nB * u)[..., None]
    k = (0.85 + 0.15 * np.sin(2 * np.pi * t / 9)) * (0.7 + 0.6 * tw)
    img = 1 - (1 - base) * (1 - np.clip(bloom * k, 0, 1))
    img = img + rays * (0.75 + 0.25 * np.sin(2 * np.pi * t / 13))
    z = 1 + a.zoom * t / total
    M = cv2.getRotationMatrix2D((540, 1150), 0, z); img = cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    yp = (py + vy * t) % (2 * H) - H * 0.1; xp = px + sw * np.sin(t * 0.4 + ph)
    for j in range(P):
        s = int(size[j]); sp = sprites[s]; r = sp.shape[0] // 2; cx, cy = int(xp[j]) % W, int(yp[j])
        if cy - r < 0 or cy + r >= H or cx - r < 0 or cx + r >= W: continue
        fl = br[j] * (0.6 + 0.4 * np.sin(t * 1.3 + ph[j])) * min(1, cy / 300)
        img[cy - r:cy + r + 1, cx - r:cx + r + 1] += sp * fl * 0.5
    img = np.clip(img, 0, 1) * vign
    def over(rgb_a, x, y, alpha):
        rgb, al = rgb_a; h, w = rgb.shape[:2]; al = al * alpha
        img[y:y + h, x:x + w] = img[y:y + h, x:x + w] * (1 - al) + rgb * al
    fa = min(1, t / 1.2)
    reg = img[FY + 30:FY + 370, 60:1020]; img[FY + 30:FY + 370, 60:1020] = reg * (1 - glass * fa) + cv2.GaussianBlur(reg, (0, 0), 14) * glass * fa
    over(frame, 0, FY, fa)
    for c, ci in zip(caps, capimg):  # caption fades: in 0.6 s (starts 0.4 s early), out 0.35 s
        if c["s"] - 0.4 <= t < c["e"] + 0.0:
            al = min(1, (t - c["s"] + 0.4) / 0.6, (c["e"] - t) / 0.35 if c is not caps[-1] else 1)
            over(ci, 110, FY + 60, max(0, al))
    ff.stdin.write((img * 255).astype(np.uint8).tobytes())
    if f % 300 == 0: print(f"{t:.0f}s", flush=True)
ff.stdin.close(); ff.wait()
