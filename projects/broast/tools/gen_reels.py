#!/usr/bin/env python3
"""Reels 9:16 (1080x1920) Facebook version with voice-over — Broast Chicken."""
import math, random, os
BASE = os.path.dirname(__file__)
OUT = os.path.join(BASE, "..", "broast_reels", "index.html")
DUR = 66.8; END = round(DUR - 47.8, 2)
R = random.Random(11)

def video(id, src, start, dur, mstart, cls="vid", audio=None, track=2, style="", rate=None):
    a = f'data-has-audio="true" data-volume="{round(audio*0.5,2)}"' if audio else "muted"
    st = f' style="{style}"' if style else ""
    rt = f' data-playback-rate="{rate}"' if rate else ""
    return (f'<video id="{id}" class="clip {cls}" src="{src}" data-start="{start}" data-duration="{dur}" '
            f'data-media-start="{mstart}" data-track-index="{track}" {a}{rt} playsinline{st}></video>')
def slogan(t):
    return f'<span class="slogan">{t}</span>'
def price(n, frm=True):
    f = '<span class="from">من</span>' if frm else ""
    return f'{f}<span class="price" dir="ltr">{n}<small> L.E</small></span>'
def tblock(id, start, dur, lines, tape, size=150):
    return (f'<div id="{id}" class="clip tblock" data-start="{start}" data-duration="{dur}" data-track-index="5" data-layout-allow-overflow>'
            f'<div class="name" style="font-size:{size}px">{"<br>".join(lines)}<span class="shine"></span></div><div class="tape">{tape}</div></div>')
def full(k, src, start, dur, ms, vol=1.0):
    return f'<div id="f{k}" class="fullv">' + video(f"v_{k}", src, start, dur, ms, audio=vol) + '</div>'

LX, LY, LW, LH = 90, 376, 900, 1169
def logo_shards():
    cols, rows = 6, 8
    P = [[(min(100, max(0, c*100/cols + (R.uniform(-5, 5) if 0 < c < cols else 0))),
           min(100, max(0, r*100/rows + (R.uniform(-4, 4) if 0 < r < rows else 0)))) for c in range(cols+1)] for r in range(rows+1)]
    out = []; i = 0
    for r in range(rows):
        for c in range(cols):
            a, b, cc, d = P[r][c], P[r][c+1], P[r+1][c+1], P[r+1][c]
            for t in ([(a, b, cc), (a, cc, d)] if R.random() < .5 else [(a, b, d), (b, cc, d)]):
                cx = sum(p[0] for p in t)/3; cy = sum(p[1] for p in t)/3
                out.append(f'<div class="lshard" id="ls{i}" data-cx="{cx:.1f}" data-cy="{cy:.1f}" style="clip-path:polygon({",".join(f"{p[0]:.2f}% {p[1]:.2f}%" for p in t)});transform-origin:{cx:.1f}% {cy:.1f}%"></div>'); i += 1
    return "\n".join(out)
def cracks():
    paths = []
    for gi, (x, y) in enumerate([(430, 950), (650, 950)]):
        for i in range(10):
            ang = 2*math.pi*i/10 + R.uniform(-.25, .25); d = f"M{x},{y}"; px, py = x, y; L = R.uniform(260, 600)
            for s in range(5):
                a2 = ang + R.uniform(-.35, .35); px += math.cos(a2)*L/5; py += math.sin(a2)*L/5; d += f" L{px:.0f},{py:.0f}"
            paths.append(f'<path class="crack c{gi}" d="{d}" pathLength="1"/>')
        paths.append(f'<circle cx="{x}" cy="{y}" r="34" class="crackring c{gi}"/>')
    return "\n".join(paths)
WA = '<svg viewBox="0 0 24 24" class="ico"><path fill="#FFC400" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.7-1.3a.5.5 0 0 0 0-.4c0-.1-.6-1.4-.8-1.9s-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.9 2.9 0 0 0-.9 2.2 5.1 5.1 0 0 0 1 2.7 11.7 11.7 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>'
PIN = '<svg viewBox="0 0 24 24" class="ico"><path fill="#FFC400" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>'
PHONE = '<svg viewBox="0 0 24 24" class="ico"><path fill="#FFC400" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1z"/></svg>'

H = []
H.append('<div id="rays0" class="rays" style="left:-500px;top:-90px;width:2080px;height:2080px"></div>')
H.append(f'<img id="logoBig" class="clip logoimg" src="assets/img/logo.png" data-start="0" data-duration="1.95" data-track-index="5" style="left:{LX}px;top:{LY}px;width:{LW}px;height:{LH}px">')
H.append(f'<div id="logoBigShine" class="shine big" style="left:{LX}px;top:{LY}px;width:{LW}px;height:{LH}px"></div>')
H.append('<div id="hookm" class="mascot mfull">' + video("v_hook", "assets/m/hook.webm", 0, 6.2, 0.5, track=3) + '</div>')
H.append('<div id="hooktxt" class="clip" data-start="3.1" data-duration="3.1" data-track-index="5" data-layout-allow-overflow style="position:absolute;left:0;top:210px;width:1080px;height:640px">'
         '<div id="tagA" class="bigtag">قرمشة<br>متتقاومش<span class="shine"></span></div>'
         '<div id="tagB" class="tape small"><span class="loc">الزرقا – كوبري المركز</span></div></div>')
H.append('<div id="throwm" class="mascot mfull">' + video("v_throw", "assets/m/throw2.webm", 6.2, 1.6, 2.9, track=3) + '</div>')
H.append(full("box1", "assets/fv/box1.mp4", 7.8, 1.9, 1.7))
H.append('<div id="tri" class="tri"><div id="triw" class="fullv" style="opacity:1">' + video("v_tri", "assets/fv2/tri.mp4", 9.7, 1.9, 0, audio=1.0) + '</div>'
         '<div class="shutter" id="sh0" style="top:0"></div><div class="shutter" id="sh1" style="top:640px"></div><div class="shutter" id="sh2" style="top:1280px"></div>'
         '<div class="divider" id="dv0" style="top:636px"></div><div class="divider" id="dv1" style="top:1276px"></div></div>')
H.append('<div id="bghouse" class="bgv">' + video("vb_house", "assets/bg/house16v.mp4", 11.6, 4.6, 0.6, cls="bgvid", track=1) + '</div>')
H.append('<div id="housew" class="housev">' + video("v_house", "assets/f/house16.mp4", 11.6, 4.6, 0.6, audio=0.55) + '</div>')
H.append(tblock("t_house", 12.0, 4.2, ["هاوس برجر"], slogan("طبقات من النار")))
H.append(full("morph", "assets/fv/morph.mp4", 16.2, 1.25, 2.15))
H.append(full("lava", "assets/fv2/lava.mp4", 17.4, 4.4, 2.2))
H.append(tblock("t_house2", 16.35, 1.15, ["هاوس برجر"], slogan("طبقات من النار")))
H.append(tblock("t_lava", 17.5, 4.3, ["كريمي لافا", "تشيكن"], slogan("جبنة بتسيح"), 140))
H.append('<div id="winkm" class="mascot mfull">' + video("v_wink", "assets/m/wink.webm", 21.8, 2.2, 0.0, track=3) + '</div>')
BL = [("beef", 24.0, 1.2, None, None, 0.8, "fv2"), ("cowboy", 27.2, 1.0, ["تشيكن برجر"], slogan("قرمشة متتقاومش"), 0.8, "fv2"),
      ("drum2", 30.4, 0.0, ["بروست مقرمش"], slogan("دهبي ومقرمش"), 0.8, "fv2"), ("rizo", 33.6, 3.0, ["ريزو"], slogan("رز وشيش ولا أحلى"), 0.6, "fv2"), ("crepe", 36.8, 1.0, ["كريبات"], slogan("محشية على الآخر"), 0.7, "fv2")]
for (k, st, ms, nm, tp, vol, fd) in BL:
    H.append(full(k, f"assets/{fd}/{k}.mp4", st, 3.2, ms, vol))
    if nm: H.append(tblock(f"t_{k}", round(st + 0.2, 2), 2.95, nm, tp))
H.append(tblock("t_beef", 22.35, 4.8, ["بيف برجر"], slogan("لحمة على أصولها")))
cards = ["S08_box-2pc_130", "S08_box-3pc_170", "S08_box-4pc_220", "S08_box-5pc_270", "S08_box-9pc_450", "S02b_S07c_broast-box-12pc"]
counts = [("2", "قطعة"), ("3", "قطع"), ("4", "قطع"), ("5", "قطع"), ("9", "قطع"), ("12", "قطعة")]
H.append('<div id="bgmeals" class="bgv">' + video("vb_meals", "assets/fv/box2.mp4", 40.0, 5.0, 3.0, cls="bgvid", track=1).replace('data-has-audio="true" data-volume="0.5"', 'muted').replace(' data-volume="0.5"','') + '</div>')
H.append('<div id="meals" class="clip" data-start="40.0" data-duration="5.0" data-track-index="5" data-layout-allow-overflow data-layout-allow-overlap style="position:absolute;inset:0">'
         '<div id="cardstack">' + "".join(f'<div class="card" id="cd{i}"><img src="assets/img/{c}.jpg"></div>' for i, c in enumerate(cards)) + '</div>'
         '<div id="mealtitle">وجبات البروست</div><div id="counter">' + "".join(f'<div class="cnt" id="cn{i}"><span class="num" dir="ltr">{n}</span><span class="unit">{u}</span></div>' for i, (n, u) in enumerate(counts)) + '</div>'
         f'<div class="tape" id="mealtape">{slogan("للعيلة كلها")}</div></div>')
H.append('<div id="ribbonm" class="mascot mfull">' + video("v_ribbon", "assets/m/ribbon.webm", 45.0, 2.8, 1.0, track=3) + '</div>')
H.append('<div id="bgend" class="bgv">' + video("vb_end", "assets/bg/house16v.mp4", 47.8, END, 0.5, cls="bgvid", track=1, rate=0.5) + '</div>')
H.append('<div id="endshade"></div>')
H.append('<div id="rays2" class="rays" style="left:-500px;top:-500px;width:2080px;height:2080px"></div>')
H.append('<div id="endm" class="mascot" style="left:230px;top:960px;width:620px;height:1102px">' + video("v_endm", "assets/m/endloop.webm", 47.8, END, 0, track=3) + '</div>')
H.append(f'<div id="endcard" class="clip" data-start="47.8" data-duration="{END}" data-track-index="5" data-layout-allow-overflow data-layout-allow-overlap style="position:absolute;inset:0">'
         '<img id="logoEnd" class="logoimg" src="assets/img/logo.png" style="left:250px;top:150px;width:580px;height:753px">'
         '<div id="logoEndShine" class="shine big" style="left:250px;top:150px;width:580px;height:753px"></div>'
         '<div id="tagEnd">اطلب دلوقتي</div>'
         f'<div id="bar"><div id="phone">{PHONE}<span dir="ltr">01029215423</span></div>'
         f'<div id="wa">{WA}<span dir="ltr">01127923862</span></div>'
         f'<div id="addr">{PIN}<span>الزرقا – كوبري المركز – بجوار فرع فوري</span></div></div></div>')
H.append('<div id="topshade" class="clip" data-start="11.6" data-duration="33.4" data-track-index="4"></div>')
H.append('<div id="bug" class="clip" data-start="11.6" data-duration="33.4" data-track-index="6" style="position:absolute;left:40px;top:60px;width:120px;height:160px"><img id="bugimg" src="assets/img/logo.png" style="width:120px"></div>')

S = []
def add(id, f, t, v): S.append((id, f, round(t, 3), v))
add("a_logo0", "impact-bass-1.mp3", 0.0, 1.0); add("a_sp0", "sparkle.mp3", 0.55, 0.45)
add("a_k1", "glitch-3.mp3", 0.9, 0.45); add("a_k2", "pop.mp3", 1.32, 0.6)
add("a_hook", "hook_burst.wav", 1.1, 0.9); add("a_burst", "impact-bass-1.mp3", 1.85, 1.0); add("a_bw", "whoosh.mp3", 1.76, 0.7)
add("a_tg", "pop.mp3", 3.15, 0.55); add("a_tgb", "click-soft.mp3", 3.5, 0.45)
add("a_wh1", "whoosh-short.mp3", 6.04, 0.7); add("a_thr", "whoosh.mp3", 7.1, 0.55); add("a_zm", "whoosh-cinematic.mp3", 7.8 - 2.55, 0.45)
add("a_3up", "impact-bass-1.mp3", 9.8, 0.85); add("a_zm2", "whoosh.mp3", 11.44, 0.7)
add("a_hp", "pop.mp3", 12.42, 0.6); add("a_hs", "sparkle.mp3", 13.2, 0.35)
add("a_wh2", "whoosh-short.mp3", 16.04, 0.7); add("a_crash", "impact-bass-2.mp3", 17.4 - 2.07, 0.75); add("a_lp", "click-soft.mp3", 17.95, 0.5)
add("a_drop", "whoosh-short.mp3", 21.66, 0.6); add("a_wp", "pop.mp3", 22.3, 0.55); add("a_wh3", "whoosh.mp3", 23.84, 0.6)
for i, t in enumerate([27.2, 30.4, 33.6, 36.8, 40.0]): add(f"a_tr{i}", "whoosh.mp3" if i % 2 == 0 else "whoosh-short.mp3", t - 0.16, 0.65)
for i, t in enumerate([27.8, 31.0, 34.2, 37.4]): add(f"a_tp{i}", "pop.mp3" if i % 2 == 0 else "click-soft.mp3", t - 0.1, 0.45)
for i in range(6): add(f"a_cd{i}", "pop.mp3" if i % 2 == 0 else "click-soft.mp3", 40.2 + 0.55*i - 0.1, 0.5)
add("a_m12", "sparkle.mp3", 42.98, 0.45); add("a_mx", "whoosh.mp3", 44.84, 0.6)
add("a_rise", "whoosh-cinematic.mp3", 46.4 - 2.55, 0.4); add("a_snip", "ribbon_snip.wav", 46.0, 1.0)
add("a_we", "whoosh.mp3", 47.64, 0.65); add("a_logoE", "impact-bass-1.mp3", 47.97, 1.0); add("a_spE", "sparkle.mp3", 48.1, 0.6)
add("a_mp", "pop.mp3", 48.55, 0.5); add("a_ad", "click-soft.mp3", 48.85, 0.4); add("a_ph", "pop.mp3", 49.15, 0.45)
S[:] = [(i, f, t, round(v*(0.85 if 'impact' in f else 0.55), 2)) for (i, f, t, v) in S]
DURS = {"glitch-3.mp3": 3.1, "hook_burst.wav": 2.2, "impact-bass-1.mp3": 2.12, "whoosh.mp3": .57, "impact-bass-2.mp3": 2.59, "sparkle.mp3": 1.8,
        "whoosh-short.mp3": .57, "whoosh-cinematic.mp3": 5.54, "pop.mp3": .72, "click-soft.mp3": .37, "ribbon_snip.wav": 4.5}
lanes, sh = [], []
for (id, f, t, v) in sorted(S, key=lambda s: s[2]):
    for li, e in enumerate(lanes):
        if e <= t: lanes[li] = t + DURS[f]; break
    else: lanes.append(t + DURS[f]); li = len(lanes) - 1
    sh.append(f'<audio id="{id}" class="clip" src="assets/sfx/{f}" data-start="{t}" data-volume="{v}" data-track-index="{10+li}"></audio>')
VO = [(0.00,0.86,0.12),(0.86,5.10,2.55),(5.10,8.00,6.95),(8.00,10.00,9.85),(10.00,14.48,11.75),(14.48,15.74,16.15),(15.74,19.76,17.55),
      (19.76,21.70,22.3),(21.70,23.56,27.4),(23.56,26.12,30.55),(26.12,28.12,33.8),(28.12,29.94,37.0),(29.94,34.38,40.15),(34.38,35.28,45.4),(35.28,49.79,47.95)]
for i, (a, b, t) in enumerate(VO):
    sh.append(f'<audio id="vo{i:02d}" class="clip" src="assets/sfx/vo.wav" data-start="{t}" data-duration="{round(b-a,2)}" data-media-start="{a}" data-volume="1" data-fade-in="0.02" data-fade-out="0.04" data-track-index="30"></audio>')

CSS = open(os.path.join(BASE, "v2.css")).read().replace("1920px", "__W__").replace("1080px", "__H__").replace("__W__", "1080px").replace("__H__", "1920px")
CSS += open(os.path.join(BASE, "reels.css")).read()
html = f"""<!doctype html>
<html lang="ar"><head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
<script src="assets/js/gsap.min.js"></script><style>{CSS}</style></head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{DUR}" data-width="1080" data-height="1920">
  <div id="base"></div><div id="leak"></div><div id="heat"></div>
  <div id="cam">
{chr(10).join(H)}
    <div id="logoShards" style="left:{LX}px;top:{LY}px;width:{LW}px;height:{LH}px">{logo_shards()}</div>
    <svg id="cracks" viewBox="0 0 1080 1920">{cracks()}</svg>
  </div>
  <canvas id="pcv" width="1080" height="1920"></canvas>
  <div id="wipe"></div><div id="streak"></div><div id="flash"></div><div id="vig"></div><div id="fade"></div>
{chr(10).join(sh)}
</div>
<script src="assets/js/film_reels.js"></script>
</body></html>
"""
open(OUT, "w").write(html)
print("wrote", OUT, len(html))
