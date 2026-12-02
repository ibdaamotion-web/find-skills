"""Render the recitation video: graded still + breathing bloom + twinkling lights + soft falling
light particles + faint top light rays + slow push-in + word-by-word glowing captions + name line + timed Uthmani captions.
Usage: python3 render_video.py --look lookdir --caps caps.json --capdir capsdir --audio final.wav --out out.mp4
       [--cap-y 440] [--fps 30] [--start 0 --dur 0 (0=full)] [--zoom 0.05]"""
import argparse, json, os, subprocess
import cv2, numpy as np
ap = argparse.ArgumentParser()
for k in ["look", "caps", "capdir", "audio", "out"]: ap.add_argument("--" + k, required=True)
ap.add_argument("--cap-y", type=int, default=440, help="top of the 940x240 caption box; name line sits 250 px below")
ap.add_argument("--fps", type=int, default=30); ap.add_argument("--start", type=float, default=0)
ap.add_argument("--dur", type=float, default=0); ap.add_argument("--zoom", type=float, default=0.05)
ap.add_argument("--particles", type=int, default=110)
ap.add_argument("--particle-mode", default="fall", choices=["fall", "dust", "beamfall"], help="dust = slow floating motes that shine inside the beam; beamfall = soft lights falling slowly, brightest inside the beam")
ap.add_argument("--beam", default="", help="light-beam polygon x1,y1,x2,y2,... (e.g. window -> subject)")
ap.add_argument("--beam-strength", type=float, default=0.2)
ap.add_argument("--beam-color", default="1.0,0.94,0.86", help="BGR multipliers (default cool silver)")
ap.add_argument("--rays", type=float, default=0.07, help="strength of faint top light rays (0 = off)")
ap.add_argument("--cap-style", default="glow", choices=["glow", "rise"], help="glow = faint caption, words light up; rise = each word rises out of blur")
ap.add_argument("--t0", type=float, default=0, help="animation time offset (outro: continue the main clip's motion)")
ap.add_argument("--zoom-total", type=float, default=0, help="seconds the push-in spans (default: audio length)")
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
name = rgba(f"{a.capdir}/name.png"); CY = a.cap_y
capimg = [(rgba(f"{a.capdir}/c{i:02d}_dim.png"), rgba(f"{a.capdir}/c{i:02d}_lit.png"), json.load(open(f"{a.capdir}/c{i:02d}.json"))["rects"]) for i in range(len(caps))]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
vign = np.clip(1 - 0.35 * (((xx - 540) / 700) ** 2 + ((yy - 1000) / 1150) ** 2), 0.55, 1)[..., None]
# soft darkening behind the text area (no box) for readability
vign = vign * (1 - 0.28 * np.exp(-(((xx - 540) / 520) ** 2 + ((yy - (a.cap_y + 165)) / 230) ** 2)))[..., None]
# faint light rays from the top (light falling from the sky)
rays = np.zeros((H, W), np.float32); rng = np.random.default_rng(3)
for _ in range(9):
    x = rng.uniform(150, 930); wdt = rng.uniform(40, 140)
    rays += np.exp(-((xx - x - (yy * rng.uniform(-.08, .08))) / wdt) ** 2) * rng.uniform(.4, 1)
rays = cv2.GaussianBlur(rays * np.clip(1 - yy / 1500, 0, 1) ** 1.6, (0, 0), 25)
rays = (rays / rays.max())[..., None] * np.array([0.55, 0.8, 1.0], np.float32) * a.rays
# twinkle noise keyframes (low-res, interpolated in time)
def noise(seed): return cv2.resize(np.random.default_rng(seed).random((60, 34)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
KEY = 2.5
beam = None
if a.beam:
    pts = np.array([float(v) for v in a.beam.split(",")], np.float32).reshape(-1, 2)
    bm = np.zeros((H, W), np.float32); cv2.fillPoly(bm, [pts.astype(np.int32)], 1.0)
    d = np.clip((yy - pts[:, 1].min()) / (pts[:, 1].max() - pts[:, 1].min()), 0, 1)
    bm = cv2.GaussianBlur(bm * (1 - 0.45 * d), (0, 0), 35)
    beam = bm[..., None] * np.array([float(v) for v in a.beam_color.split(",")], np.float32)
label = rgba(f"{a.capdir}/label.png") if os.path.exists(f"{a.capdir}/label.png") else None
# particles: soft golden motes slowly falling with sway
P = a.particles; pr = np.random.default_rng(11)
px, py = pr.uniform(0, W, P), pr.uniform(-H, H, P); vy = pr.uniform(18, 60, P); sw = pr.uniform(8, 30, P)
if a.particle_mode == "dust": vy = pr.uniform(-5, 9, P); sw = pr.uniform(10, 28, P)
if a.particle_mode == "beamfall": vy = pr.uniform(12, 34, P); sw = pr.uniform(6, 20, P)
ph = pr.uniform(0, 6.28, P); size = pr.choice([3, 5, 7, 11, 17], P, p=[.35, .3, .2, .1, .05]) if a.particle_mode == "fall" else pr.choice([3, 5, 7, 11], P, p=[.4, .3, .2, .1]); br = pr.uniform(.25, .9, P)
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
    t = a.t0 + a.start + f / a.fps
    i = int(t // KEY)
    if i != kidx: nA, nB, kidx = noise(i), noise(i + 1), i
    u = (t / KEY) - i; u = u * u * (3 - 2 * u); tw = (nA * (1 - u) + nB * u)[..., None]
    k = (0.85 + 0.15 * np.sin(2 * np.pi * t / 9)) * (0.7 + 0.6 * tw)
    img = 1 - (1 - base) * (1 - np.clip(bloom * k, 0, 1))
    img = img + rays * (0.75 + 0.25 * np.sin(2 * np.pi * t / 13))
    if beam is not None: img = 1 - (1 - img) * (1 - beam * a.beam_strength * (0.8 + 0.2 * np.sin(2 * np.pi * t / 10)))
    z = 1 + a.zoom * min(t, a.zoom_total or total) / (a.zoom_total or total)
    M = cv2.getRotationMatrix2D((540, 1150), 0, z); img = cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    yp = (py + vy * t) % (2 * H) - H * 0.1; xp = px + sw * np.sin(t * 0.4 + ph)
    for j in range(P):
        s = int(size[j]); sp = sprites[s]; r = sp.shape[0] // 2; cx, cy = int(xp[j]) % W, int(yp[j])
        if cy - r < 0 or cy + r >= H or cx - r < 0 or cx + r >= W: continue
        fl = br[j] * (0.6 + 0.4 * np.sin(t * 1.3 + ph[j])) * min(1, cy / 300)
        if a.particle_mode == "dust": fl *= 0.12 + (3.5 * float(beam[cy, cx].mean()) if beam is not None else 0.6)
        if a.particle_mode == "beamfall": fl *= 0.5 + (4.5 * float(beam[cy, cx].mean()) if beam is not None else 0.4)
        img[cy - r:cy + r + 1, cx - r:cx + r + 1] += sp * fl * 0.5
    img = np.clip(img, 0, 1) * vign
    def over(rgb_a, x, y, alpha):
        rgb, al = rgb_a; h, w = rgb.shape[:2]; al = al * alpha
        img[y:y + h, x:x + w] = img[y:y + h, x:x + w] * (1 - al) + rgb * al
    over(name, 0, CY + 250, min(1, t / 1.2))
    if label is not None: over(label, 0, CY - 80, min(1, t / 1.2))
    for c, (dim, lit, rects) in zip(caps, capimg):  # caption: faint words fade in 0.4 s early, each word lights up when recited
        if c["s"] - 0.4 <= t < c["e"]:
            al = max(0, min(1, (t - c["s"] + 0.4) / 0.5, (c["e"] - t) / 0.35 if c["e"] < total - 0.5 else 1))
            if a.cap_style == "rise":
                for (x0, y0, x1, y1), ws in zip(rects, c["wt"]):
                    pgr = min(1, max(0, (t - ws + 0.15) / 0.7))
                    if pgr <= 0: continue
                    e = 1 - (1 - pgr) ** 3; X0, X1, Y0, Y1 = max(0, int(x0) - 6), int(x1) + 6, max(0, int(y0)), int(y1)
                    rgb, al_ = lit[0][Y0:Y1, X0:X1], lit[1][Y0:Y1, X0:X1]
                    if pgr < 1:
                        sg = (1 - e) * 6 + 0.01; rgb = cv2.GaussianBlur(rgb, (0, 0), sg); al_ = cv2.GaussianBlur(al_, (0, 0), sg)[..., None]
                    dy = int((1 - e) * 22); yy0 = CY + Y0 + dy; hh = min(Y1 - Y0, H - yy0)
                    sub = img[yy0:yy0 + hh, 70 + X0:70 + X1]; A_ = al_[:hh] * e * al
                    img[yy0:yy0 + hh, 70 + X0:70 + X1] = sub * (1 - A_) + rgb[:hh] * A_
                continue
            m = np.zeros(dim[1].shape, np.float32)
            for (x0, y0, x1, y1), ws in zip(rects, c["wt"]):
                k = min(1, max(0, (t - ws) / 0.35))
                if k > 0: m[max(0, int(y0) - 12):int(y1) + 12, max(0, int(x0) - 8):int(x1) + 8] = np.maximum(m[max(0, int(y0) - 12):int(y1) + 12, max(0, int(x0) - 8):int(x1) + 8], k)
            m = cv2.GaussianBlur(m, (0, 0), 5)[..., None] if m.any() else m
            over((dim[0], dim[1] * (1 - m)), 70, CY, al)
            over((lit[0], lit[1] * m), 70, CY, al)
    ff.stdin.write((img * 255).astype(np.uint8).tobytes())
    if f % 300 == 0: print(f"{t:.0f}s", flush=True)
ff.stdin.close(); ff.wait()
