# Build the picture: segments -> concat -> alpha overlays. Output: edit/out/picture.mp4
import subprocess, os, json, sys
sys.path.insert(0, os.path.dirname(__file__))
from edl import *

OUT = f"{P}/edit/out"; SEG = f"{OUT}/seg3"; os.makedirs(SEG, exist_ok=True)
ENC = ["-an", "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", "-r", str(FPS)]
def ff(*a): subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *a], check=True)

items, vos, ovs, total = timeline()
segs = []
for n, (t, kind, src, dur, o) in enumerate(items):
    N = round(dur * FPS); f = f"{SEG}/s{n:02d}_{src}.mp4"; segs.append(f)
    if os.path.exists(f) and "--force" not in sys.argv: continue
    pad = f"tpad=stop_mode=clone:stop_duration={o.get('hold', 0) + 3}"
    G = "eq=contrast=1.07:saturation=1.06:gamma=0.98,colorbalance=rs=.03:bs=-.04:rm=.03:bm=-.03:rh=.02:bh=-.03,vignette=PI/5,noise=alls=5:allf=t"
    if kind == "clip" and "blur" in o:   # hide a logo in the background (x,y,w,h)
        x, y, w, h = o["blur"]
        ff("-ss", str(o.get("ss", 0)), "-i", f"{SEL}/{src}.mp4", "-filter_complex",
           f"[0:v]fps={FPS},{pad},split[a][b];[b]crop={w}:{h}:{x}:{y},boxblur=22:2,format=rgba,geq=r=r(X\,Y):g=g(X\,Y):b=b(X\,Y):a=255*min(1\,X/90)*min(1\,(H-Y)/90)[bl];[a][bl]overlay={x}:{y},{G},format=yuv420p[v]",
           "-map", "[v]", "-frames:v", str(N), *ENC, f)
    elif kind == "clip":
        ff("-ss", str(o.get("ss", 0)), "-i", f"{SEL}/{src}.mp4", "-vf", f"fps={FPS},{pad},{G},format=yuv420p", "-frames:v", str(N), *ENC, f)
    elif kind == "mg":
        ff("-ss", str(o.get("ss", 0)), "-i", f"{MG}/{src}.mp4", "-vf", f"fps={FPS},{pad},format=yuv420p", "-frames:v", str(N), *ENC, f)
    elif kind == "still":
        z = {"in": f"1+0.10*on/{N}", "out": f"1.10-0.10*on/{N}", "pan": "1.12"}[o["zoom"]]
        x = f"(iw-iw/zoom)*on/{N}" if o["zoom"] == "pan" else "iw/2-(iw/zoom/2)"
        ff("-loop", "1", "-i", f"{ST}/{src}.jpg", "-vf",
           f"scale=2160:3840:force_original_aspect_ratio=increase,crop=2160:3840,zoompan=z='{z}':x='{x}':y='ih/2-(ih/zoom/2)':d={N}:s=1080x1920:fps={FPS},{G},format=yuv420p",
           "-frames:v", str(N), *ENC, f)
    elif kind == "split":
        ins, fc = [], [f"color=c=black:s=1080x1920:r={FPS}:d={dur}[bg]"]
        for i, w in enumerate(o["wins"]):
            ins += ["-i", f"{SEL}/{w}.mp4"]
            fc.append(f"[{i}:v]fps={FPS},{pad},scale=900:-2,crop=900:300:0:(ih-300)/2,setpts=PTS-STARTPTS[w{i}]")
        ins += ["-i", f"{MG}/{src}.mov"]
        lay = "[bg]"
        for i, y in enumerate([480, 820, 1160]):
            fc.append(f"{lay}[w{i}]overlay=90:{y}[l{i}]"); lay = f"[l{i}]"
        fc.append(f"{lay}[3:v]overlay=0:0,format=yuv420p[v]")
        ff(*ins, "-filter_complex", ";".join(fc), "-map", "[v]", "-frames:v", str(N), *ENC, f)
    print(f"{t:7.2f}s  {kind:5s} {src} ({dur}s)")

lst = f"{OUT}/concat.txt"; open(lst, "w").write("".join(f"file '{s}'\n" for s in segs))
ff("-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", f"{OUT}/base_v3.mp4")

# gold flash on section changes
FL = f"{OUT}/flash.mov"
if not os.path.exists(FL):
    ff("-f", "lavfi", "-i", "color=c=0xFFD98A:s=1080x1920:r=30:d=0.4", "-vf", "format=rgba,colorchannelmixer=aa=0.75,fade=in:st=0:d=0.08:alpha=1,fade=out:st=0.12:d=0.28:alpha=1", "-c:v", "png", FL)
ovs = ovs + [("__flash", max(0, t - 0.06)) for t, k, s_, d, o in items if o.get("tr") and t > 0]
# alpha overlays
ins, fc, lay = ["-i", f"{OUT}/base_v3.mp4"], [], "[0:v]"
for i, (name, start) in enumerate(ovs, 1):
    ins += ["-i", FL if name == "__flash" else f"{MG}/{name}.mov"]
    fc.append(f"[{i}:v]format=rgba,setpts=PTS-STARTPTS+{start}/TB[o{i}]")
    fc.append(f"{lay}[o{i}]overlay=0:0:eof_action=pass[x{i}]"); lay = f"[x{i}]"
fc.append(f"{lay}format=yuv420p[v]")
ff(*ins, "-filter_complex", ";".join(fc), "-map", "[v]", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-r", str(FPS), "-movflags", "+faststart", f"{OUT}/picture_v3.mp4")
json.dump({"total": total, "vo": vos, "overlays": ovs, "items": [(t, k, s, d) for t, k, s, d, _ in items]}, open(f"{OUT}/timeline.json", "w"), ensure_ascii=False, indent=1)
print("TOTAL", round(total, 2), "s")
