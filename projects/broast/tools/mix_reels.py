#!/usr/bin/env python3
"""Reels audio mix v3 (clean): dry voice-over (Adam), soft whooshes + natural food sounds only (no hits/pops/clicks),
gentle daf/riq bed ducked deep under the voice. VO is cut only inside measured silences."""
import re, subprocess, os, sys
D = os.path.join(os.path.dirname(__file__), "..", os.environ.get("PROJ", "broast_reels"))
html = open(os.path.join(D, "index.html")).read()
DUR = float(os.environ.get("DUR", 63.6))
NOVO = os.environ.get("NOVO") == "1"
OUT = sys.argv[1]; BED = sys.argv[2] if len(sys.argv) > 2 else None
# clean broadcast voice chain: no reverb / echo
VOFX = ("highpass=f=80,equalizer=f=300:t=q:w=1.2:g=-2,equalizer=f=3000:t=q:w=1.4:g=2,"
        "deesser=i=0.4:m=0.5:f=0.5,acompressor=threshold=-22dB:ratio=3:attack=8:release=120:makeup=3")
# Adam (vo.wav) lines, boundaries inside measured silences, placed on their scenes
VO = [(0.00, 1.15, 0.12), (0.00, 2.14, 2.90, "vo_patch2.wav"), (5.31, 8.27, 7.16), (8.27, 10.21, 10.12),
      (2.14, 6.41, 11.96, "vo_patch2.wav"), (14.72, 15.93, 16.39), (15.93, 20.04, 17.74), (6.41, 8.90, 22.58, "vo_patch2.wav"),
      (8.90, 12.00, 27.30, "vo_patch2.wav"), (12.00, 15.78, 30.35, "vo_patch2.wav"), (15.78, 18.35, 34.20, "vo_patch2.wav"), (18.35, 20.86, 36.90, "vo_patch2.wav"),
      (10.14, 14.84, 40.20, "vo_patch.wav"), (34.57, 35.41, 45.59), (35.41, 36.53, 48.08), (20.86, 35.24, 49.20, "vo_patch2.wav"), (47.51, 49.79, 63.80)]
KEEP = {"whoosh.mp3": 0.3, "whoosh-short.mp3": 0.3, "whoosh-cinematic.mp3": 0.4, "ribbon_snip.wav": 0.8}
inputs, fx_ch, vo_ch, hit_ch = ["__SIL__", "__SIL__", "__SIL__"], ["[0:a]anull[f0]"], ["[1:a]anull[v1]"], ["[2:a]anull[h2]"]
def chain(i, start, ms, dur, vol, extra="", fade=0.0):
    f = f"[{i}:a]atrim=start={ms}:duration={dur},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo"
    if fade: f += f",afade=t=in:d={fade},afade=t=out:st={max(0, dur - fade)}:d={fade}"
    if extra: f += "," + extra
    return f + f",volume={vol},adelay={int(start*1000)}|{int(start*1000)},apad"
def attrs(tag): return dict(re.findall(r'([\w-]+)="([^"]*)"', tag))
for m in re.finditer(r'<(audio|video)\b[^>]*>', html):
    a = attrs(m.group(0))
    if m.group(1) == "video" and a.get("data-has-audio") != "true": continue
    if a.get("id", "").startswith("vo"): continue
    src = os.path.join(D, a["src"]); name = os.path.basename(src)
    if "/fv2/" in src and name in ("cowboy.mp4", "beef.mp4"): continue   # these takes carry music/rumble
    if m.group(1) == "audio":
        if name not in KEEP: continue            # drop impacts, pops, clicks, glitches, sparkles, glass burst
        v = KEEP[name]
        extra = "lowpass=f=9000"
    else:
        v = float(a.get("data-volume", 1)) * 0.8   # natural food sounds (crunch / sizzle / box)
        extra = "acompressor=threshold=-18dB:ratio=4:attack=2:release=80,lowpass=f=11000"
    st = float(a["data-start"]); ms = float(a.get("data-media-start", 0))
    dur = float(a.get("data-duration", 0)) or float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src], capture_output=True, text=True).stdout)
    i = len(inputs); inputs.append(src); fx_ch.append(chain(i, st, ms, dur, v, extra, 0.03) + f"[f{i}]")
EL = os.path.join(D, "assets/sfx/el"); SFXD = os.path.join(D, "assets/sfx")
HITS = [  # (file, hit_time, vol, onset_in_file, pitch)
    ("explosion.mp3", 0.06, 0.55, 0.44, 1.00),   # logo slams in
    ("explosion.mp3", 1.90, 0.95, 0.44, 0.94),   # rooster breaks the logo
    ("explosion.mp3", 17.40, 0.55, 0.44, 1.06),  # house burger crashes into creamy lava
]
for k, t in enumerate([7.8, 9.7, 11.6, 16.2, 24.0, 27.2, 30.4, 33.6, 36.8, 40.0, 45.0, 47.8]):
    HITS.append(("trans.mp3", t, 0.6, 0.63, [1.0, 0.95, 1.05, 0.97, 1.03][k % 5]))
GFX = [(t, 0.22) for t in [0.5, 3.2, 12.5, 17.98, 22.75, 27.8, 31.0, 34.2, 37.4, 40.6, 48.05, 49.2]]  # soft shimmer on titles/prices
for (f, t, v, on, pr) in HITS:
    src = os.path.join(EL, f); on2 = on / pr; st = t - on2; ms = 0.0
    if st < 0: ms, st = -st * pr, 0.0
    i = len(inputs); inputs.append(src)
    ch = (f"[{i}:a]atrim=start={ms},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,"
          f"asetrate={int(48000*pr)},aresample=48000,volume={v},adelay={int(st*1000)}|{int(st*1000)},apad[h{i}]")
    hit_ch.append(ch)
for (t, v) in GFX:
    i = len(inputs); inputs.append(os.path.join(SFXD, "sparkle.mp3"))
    fx_ch.append(f"[{i}:a]aformat=sample_rates=48000:channel_layouts=stereo,highpass=f=2500,afade=t=out:st=0.8:d=0.6,volume={v},adelay={int(t*1000)}|{int(t*1000)},apad[f{i}]")
SIZ = os.path.join(D, "assets/fv/beef.mp4")
for t in [11.6, 17.4, 24.0, 27.2, 30.4, 33.6, 36.8]:     # grill sizzle swell as each dish lands
    i = len(inputs); inputs.append(SIZ)
    fx_ch.append(f"[{i}:a]atrim=start=2.0:duration=2.6,asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,highpass=f=1200,"
                 f"afade=t=in:d=0.25,afade=t=out:st=1.4:d=1.2,volume=0.55,adelay={int(t*1000)}|{int(t*1000)},apad[f{i}]")
if BED:
    i = len(inputs); inputs.append(BED); fx_ch.append(f"[{i}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.42,apad[f{i}]")
vo = os.path.join(D, "assets/sfx/vo_raw.wav")
if NOVO: VO = []
for e in VO:
    sa, sb, t = e[:3]
    i = len(inputs); inputs.append(os.path.join(D, "assets/sfx", e[3]) if len(e) > 3 else vo)
    vo_ch.append(chain(i, t, sa, round(sb - sa, 3), 1.0, VOFX, 0.012) + f"[v{i}]")
fl = [c.rsplit("[", 1)[1][:-1] for c in fx_ch]; vl = [c.rsplit("[", 1)[1][:-1] for c in vo_ch]; hl = [c.rsplit("[", 1)[1][:-1] for c in hit_ch]
fc = ";".join(fx_ch + vo_ch + hit_ch)
fc += ";" + "".join(f"[{x}]" for x in hl) + f"amix=inputs={len(hl)}:normalize=0:duration=first[hitbus]"
fc += ";" + "".join(f"[{x}]" for x in fl) + f"amix=inputs={len(fl)}:normalize=0:duration=first[fxbus]"
fc += ";" + "".join(f"[{x}]" for x in vl) + f"amix=inputs={len(vl)}:normalize=0:duration=first,asplit=2[vobus][vokey]"
fc += ";[vokey]anullsink" if NOVO else ""
fc += ";[fxbus]anull[duck]" if NOVO else ";[fxbus][vokey]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=350:makeup=1[duck]"
fc += ";[duck][vobus][hitbus]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.9[out]"
cmd = ["ffmpeg", "-v", "error", "-y"]
for p in inputs: cmd += (["-f", "lavfi", "-t", str(DUR), "-i", "anullsrc=r=48000:cl=stereo"] if p == "__SIL__" else ["-i", p])
cmd += ["-filter_complex", fc, "-map", "[out]", "-ar", "48000", "-t", str(DUR), OUT]
subprocess.run(cmd, check=True)
print("mixed", len(inputs), "inputs ->", OUT)
