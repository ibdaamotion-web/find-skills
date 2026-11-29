#!/usr/bin/env python3
"""v2 footage engine: fast cuts, speed ramps, punch zooms, shake, RGB split, xfade transitions.
Usage: python3 edit.py <shots.json> <out.mp4>"""
import json, subprocess, sys, os, glob, shutil

CL = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "clips")
W, H, FPS = 1920, 1080, 30
TMP = sys.argv[3] if len(sys.argv) > 3 else "/tmp/v2seg"
os.makedirs(TMP, exist_ok=True)

def src(key):
    return glob.glob(os.path.join(CL, key + "-*.mp4"))[0]

def run(cmd):
    subprocess.run(cmd, check=True)

def render_shot(i, s):
    if os.environ.get("REUSE"):
        out = os.path.join(TMP, f"s{i:03d}.mp4")
        if os.path.exists(out):
            return out, (s["b"] - s["a"]) / s.get("sp", 1.0)
    """s: src, a, b, sp (speed), mi (interp), z0/z1 punch zoom, shake [t,...], rgb, rev, cx/cy zoom centre"""
    a, b, sp = s["a"], s["b"], s.get("sp", 1.0)
    d = (b - a) / sp
    vf = [f"trim={a}:{b}", "setpts=PTS-STARTPTS"]
    if s.get("rev"):
        vf.append("reverse")
    vf.append(f"setpts=PTS/{sp}")
    vf.append("minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1" if s.get("mi") else "fps=30")
    z0, z1 = s.get("z0", 1.0), s.get("z1", 1.06)
    ease = s.get("ease", "lin")
    p = f"(t/{d:.4f})" if ease == "lin" else f"(1-pow(1-t/{d:.4f},3))"
    zexp = f"({z0}+({z1}-{z0})*{p})"
    # oversize for shake
    vf.append(f"scale=w='trunc({W}*{zexp}*1.04/2)*2':h='trunc({H}*{zexp}*1.04/2)*2':eval=frame:flags=bicubic")
    cx, cy = s.get("cx", 0.5), s.get("cy", 0.5)
    sx, sy = "0", "0"
    if s.get("shake"):
        terms = "+".join(f"between(t,{t:.3f},{t+0.25:.3f})*{s.get('amp',26)}*exp(-(t-{t:.3f})*14)" for t in s["shake"])
        sx = f"({terms})*sin(t*95)"
        sy = f"({terms})*cos(t*83)"
    vf.append(f"crop={W}:{H}:x='max(0,min(iw-{W},(iw-{W})*{cx}+{sx}))':y='max(0,min(ih-{H},(ih-{H})*{cy}+{sy}))'")
    if s.get("rgb"):
        vf.append(f"rgbashift=rh={s['rgb']}:bh=-{s['rgb']}")
    if s.get("blurin"):
        pass
    vf.append("unsharp=5:5:0.5,format=yuv420p")
    out = os.path.join(TMP, f"s{i:03d}.mp4")
    run(["ffmpeg", "-v", "error", "-y", "-i", src(s["src"]), "-an", "-vf", ",".join(vf), "-t", f"{d:.4f}",
         "-c:v", "libx264", "-crf", "14", "-preset", "fast", "-r", "30", out])
    return out, d

def main():
    shots = json.load(open(sys.argv[1]))
    segs = [render_shot(i, s) for i, s in enumerate(shots)]
    # chain: xfade where shots[i]["tr"] set (transition INTO shot i), else hard cut
    inputs, fc, last, off = [], [], None, 0.0
    for i, (p, d) in enumerate(segs):
        inputs += ["-i", p]
    for i in range(len(segs)):
        fc.append(f"[{i}:v]fps=30,setpts=PTS-STARTPTS,settb=1/30[n{i}]")
    cur = "[n0]"
    total = segs[0][1]
    for i in range(1, len(segs)):
        tr = shots[i].get("tr")
        td = shots[i].get("td", 0.25)
        nxt = f"[n{i}]"
        outl = f"[v{i}]"
        if tr:
            off = total - td
            fc.append(f"{cur}{nxt}xfade=transition={tr}:duration={td}:offset={off:.4f},fps=30,settb=1/30{outl}")
            total = total - td + segs[i][1]
        else:
            fc.append(f"{cur}{nxt}concat=n=2:v=1:a=0,fps=30,settb=1/30{outl}")
            total = total + segs[i][1]
        cur = outl
    cmd = ["ffmpeg", "-v", "error", "-y"] + inputs + ["-filter_complex", ";".join(fc), "-map", cur,
           "-c:v", "libx264", "-crf", "15", "-preset", "medium", "-pix_fmt", "yuv420p", "-r", "30", sys.argv[2]]
    run(cmd)
    # timeline for overlays
    t, tl = 0.0, []
    for i, (p, d) in enumerate(segs):
        if i and shots[i].get("tr"):
            t -= shots[i].get("td", 0.25)
        tl.append({"i": i, "start": round(t, 3), "d": round(d, 3), "src": shots[i]["src"], "note": shots[i].get("note", "")})
        t += d
    json.dump(tl, open(os.path.splitext(sys.argv[2])[0] + ".timeline.json", "w"), indent=1)
    print("total", round(t, 3))

main()
