# Slice icon sheets (black bg) into transparent PNGs: alpha from brightness, colors un-premultiplied.
import sys, numpy as np, cv2
from PIL import Image
root = sys.argv[1]
sheets = [("sheet_A_1-10.png", ["live_banned","lock_closed","lock_open","warning","user_restricted",
                                "user_restored","magnifier","case_file","appeal_send","support_headset"]),
          ("sheet_B_11-19.png", ["shield_check","approved_badge","fast_clock","chat_bubbles","star_rating",
                                 "calendar_booking","live_camera","photo_camera","chat_phone"]),
          ("sheet_C_platforms.png", ["whatsapp","instagram","tiktok"])]
for fn, names in sheets:
    im = np.asarray(Image.open(f"{root}/icons/{fn}").convert("RGB")).astype(np.float32)
    lum = im.max(axis=2)
    mask = (lum > 40).astype(np.uint8)
    mask = cv2.dilate(mask, np.ones((25, 25), np.uint8))
    n, lab, st, cen = cv2.connectedComponentsWithStats(mask)
    boxes = [st[i] for i in range(1, n) if st[i][4] > 3000]
    # order rows (top/bottom by y center) then left->right
    boxes.sort(key=lambda b: (round((b[1] + b[3] / 2) / 300), b[0]))
    assert len(boxes) == len(names), (fn, len(boxes))
    for b, name in zip(boxes, names):
        x, y, w, h = b[:4]; p = 14
        x0, y0 = max(0, x - p), max(0, y - p); x1, y1 = min(im.shape[1], x + w + p), min(im.shape[0], y + h + p)
        c = im[y0:y1, x0:x1]
        a = np.clip((c.max(axis=2) - 8) / 200, 0, 1)
        a = a ** 0.85
        rgb = np.where(a[..., None] > 0.004, c / np.maximum(a[..., None], 0.004), 0)
        out = np.dstack([np.clip(rgb, 0, 255), a * 255]).astype(np.uint8)
        Image.fromarray(out, "RGBA").save(f"{root}/icons/{name}.png")
        print(name, out.shape[1], out.shape[0])
