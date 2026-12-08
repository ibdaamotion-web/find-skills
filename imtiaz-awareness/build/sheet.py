import sys; from PIL import Image
v, ts = sys.argv[1], sys.argv[2].split(","); cols = 6; w, h = 270, 480
rows = (len(ts) + cols - 1) // cols; S = Image.new("RGB", (cols * w, rows * h))
for i, t in enumerate(ts): S.paste(Image.open(f"frames/{v}-{t}.png").resize((w, h)), ((i % cols) * w, (i // cols) * h))
S.save(sys.argv[3], quality=85)
