#!/usr/bin/env python3
"""Generate the Broast fried-chicken street-screen montage (HyperFrames index.html)."""
import json, subprocess

def dur(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]).decode().strip())

# ---- sequence: (id, kind, src, media_start, use_dur, transition_in) ----
SEQ = [
    ("intro",  "v", "assets/v/intro.mp4",  0,   None, None),
    ("hook",   "v", "assets/v/hook.mp4",   0,   None, "flashO"),
    ("spice",  "v", "assets/v/spice.mp4",  0,   None, "crumb"),
    ("flour",  "v", "assets/v/flour.mp4",  0,   None, "leak"),
    ("oil",    "v", "assets/v/oil.mp4",    0,   None, "flashW"),
    ("drop",   "v", "assets/v/drop.mp4",   0,   None, "zoom"),
    ("rise",   "v", "assets/v/rise.mp4",   0,   None, "flashO"),
    ("rise2",  "v", "assets/v/rise2.mp4",  1.0, 2.4,  "whip"),
    ("knock",  "m", "assets/v/knock.webm", 0,   None, "flashO"),
    ("split",  "v", "assets/v/split.mp4",  0,   None, "crumb"),
    ("strips", "v", "assets/v/strips.mp4", 0,   None, "whip"),
    ("drizzle","v", "assets/v/drizzle.mp4",0,   None, "leak"),
    ("steam",  "v", "assets/v/steam.mp4",  0,   2.0,  "zoom"),
    ("hot",    "v", "assets/v/hot.mp4",    0,   None, "whip"),
    ("boom",   "v", "assets/v/boom.mp4",   0,   None, "flashO"),
    ("meal",   "card", "assets/v/meal.mp4",0,   None, "zoom"),
    ("ladder", "ladder", "assets/v/orbit13.mp4", 0, 13.0, "flashO"),
    ("mix",    "mix", None,                0,   6.0,  "whip"),
    ("end",    "end", "assets/v/thumbs.webm", 0, 6.6, "flashO"),
]

t = 0.0
for i, s in enumerate(SEQ):
    sid, kind, src, ms, use, tr = s
    d = use if use else round(dur(src) - ms, 3)
    SEQ[i] = dict(id=sid, kind=kind, src=src, ms=ms, d=d, tr=tr, start=round(t, 3))
    t += d
TOTAL = round(t, 3)
S = {s["id"]: s for s in SEQ}

# ---- text cards: (id, text, abs_start, dur, style) ----
TEXTS = [
    ("tHook",  "قرمشة مش طبيعية", S["hook"]["start"] + 1.9, 2.6, "big"),
    ("tSpice", "سر التتبيلة",      S["spice"]["start"] + 0.7, 2.8, "big"),
    ("tRise",  "دهبي ومقرمش",      S["rise"]["start"] + 1.0, 3.2, "big"),
    ("tSplit", "وطري من جوّه",     S["split"]["start"] + 1.0, 3.6, "big"),
    ("tStrips","استربس مقرمشة",    S["strips"]["start"] + 0.8, 3.2, "big"),
    ("tHot",   "صوص حار يولّع",    S["hot"]["start"] + 0.8, 3.2, "big"),
    ("tBoom",  "وجبات البروست",    S["boom"]["start"] + 1.4, 3.8, "big"),
]

LADDER = [("2", "قطعة", "وجبة سناك", "box2"), ("3", "قطع", "وجبة دينر", "box3"),
          ("4", "قطع", "وجبة الأكيل", "box4"), ("5", "قطع", "وجبة كومبو", "box5"),
          ("6", "قطع", "وجبة سوبر دينر", "box5"), ("9", "قطع", "وجبة عائلية", "box9"),
          ("12", "قطعة", "وجبة التوفير", "box12")]
CONTENTS = ["بطاطس", "رز", "عيش", "كولسلو", "تومية", "كاتشب"]
MIX = [("مكس 1", "قطعتين بروست<br>+ قطعة استربس"), ("مكس 2", "قطعتين بروست<br>+ قطعتين استربس")]
STR = [("3 قطع", "استربس"), ("4 قطع", "استربس"), ("6 قطع", "استربس")]

h = []
for s in SEQ:
    if s["kind"] == "v":
        h.append(f'<div class="wrap" id="w_{s["id"]}"><video id="{s["id"]}" class="clip" src="{s["src"]}" data-start="{s["start"]}" data-duration="{s["d"]}" data-media-start="{s["ms"]}" data-track-index="1" muted playsinline></video></div>')
    elif s["kind"] == "m":
        h.append(f'<div class="wrap" id="w_{s["id"]}"><div id="bg_{s["id"]}" class="clip orangebg" data-start="{s["start"]}" data-duration="{s["d"]}" data-track-index="2"><div class="rays"></div><div class="vig"></div></div>'
                 f'<div id="crack" class="clip" data-start="{s["start"]+2.9}" data-duration="{round(s["d"]-2.9,3)}" data-track-index="3"><svg viewBox="0 0 1920 1080" width="1920" height="1080"><g id="crackg" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.9">'
                 '<path d="M1180 420 L1300 300 L1380 330 L1520 180"/><path d="M1180 420 L1350 470 L1480 440 L1700 520"/><path d="M1180 420 L1240 560 L1210 700 L1290 860"/><path d="M1180 420 L1060 330 L980 360 L860 220"/><path d="M1180 420 L1050 520 L930 510 L760 640"/><path d="M1300 300 L1330 230"/><path d="M1350 470 L1380 560"/><path d="M1240 560 L1320 610"/><circle cx="1180" cy="420" r="26"/></g></svg></div>'
                 f'<video id="{s["id"]}" class="clip mascot" src="{s["src"]}" data-start="{s["start"]}" data-duration="{s["d"]}" data-track-index="4" muted playsinline></video></div>')
    elif s["kind"] == "card":
        chips = "".join(f'<div class="chip" id="chip{i}">{c}</div>' for i, c in enumerate(CONTENTS))
        h.append(f'<div class="wrap" id="w_{s["id"]}"><div id="bg_{s["id"]}" class="clip orangebg" data-start="{s["start"]}" data-duration="{s["d"]}" data-track-index="2"><div class="rays"></div><div class="vig"></div>'
                 f'<div id="contents"><div id="contTitle">كل وجبة فيها</div><div id="chips">{chips}</div></div></div>'
                 f'<div id="mealCard"><video id="{s["id"]}v" class="clip" src="{s["src"]}" data-start="{s["start"]}" data-duration="{s["d"]}" data-track-index="5" muted playsinline></video></div></div>')
    elif s["kind"] == "ladder":
        items = "".join(f'<div class="lad" id="lad{i}"><img class="ladimg" src="assets/img/{b}.png" alt=""><div class="ladtxt"><div class="ladnum"><span class="n">{n}</span><span class="u">{u}</span></div><div class="ladname">{nm}</div></div></div>' for i, (n, u, nm, b) in enumerate(LADDER))
        h.append(f'<div class="wrap" id="w_{s["id"]}"><video id="{s["id"]}v" class="clip" src="{s["src"]}" data-start="{s["start"]}" data-duration="{s["d"]}" data-track-index="1" muted playsinline></video>'
                 f'<div id="ladder" class="clip" data-start="{s["start"]}" data-duration="{s["d"]}" data-track-index="5"><div class="dim"></div><div id="ladTitle">وجبات البروست</div>{items}'
                 f'<div id="ladBar">ومعاها: {" · ".join(CONTENTS)}</div></div></div>')
    elif s["kind"] == "mix":
        mc = "".join(f'<div class="mcard" id="mc{i}"><div class="mt">{a}</div><div class="md">{b}</div></div>' for i, (a, b) in enumerate(MIX))
        sc = "".join(f'<div class="mcard" id="sc{i}"><div class="mt">{a}</div><div class="md">{b}</div></div>' for i, (a, b) in enumerate(STR))
        h.append(f'<div class="wrap" id="w_{s["id"]}"><div id="bg_{s["id"]}" class="clip orangebg" data-start="{s["start"]}" data-duration="{s["d"]}" data-track-index="2"><div class="rays"></div><div class="vig"></div>'
                 f'<div id="mixA"><div class="mtitle">وجبات المكس</div><div class="mrow">{mc}</div></div>'
                 f'<div id="mixB"><div class="mtitle">وجبات الاستربس</div><div class="mrow">{sc}</div></div>'
                 f'<div id="mixBar">ومعاهم: {" · ".join(CONTENTS)}</div></div></div>')
    elif s["kind"] == "end":
        h.append(f'<div class="wrap" id="w_{s["id"]}"><div id="bg_{s["id"]}" class="clip orangebg" data-start="{s["start"]}" data-duration="{s["d"]}" data-track-index="2"><div class="rays"></div><div class="vig"></div>'
                 '<img id="endLogo" src="assets/img/logo.png" alt="Broast Chicken"><div id="endShine"></div>'
                 '<div id="cta">اطلب دلوقتي</div>'
                 '</div>'
                 f'<video id="{s["id"]}v" class="clip mascot" src="{s["src"]}" data-start="{s["start"]}" data-duration="{round(min(s["d"], 5.8),3)}" data-track-index="4" muted playsinline></video>'
                 '<div id="endBar"><div class="eb" id="ebPhone"><span class="lbl">تليفون</span><span dir="ltr">01029215423</span></div>'
                 '<div class="eb" id="ebWa"><span class="lbl">واتساب</span><span dir="ltr">01127923862</span></div>'
                 '<div class="eb" id="ebAddr">الزرقا – كوبري المركز – بجوار فرع فوري</div></div></div>')

for tid, txt, st, d, sty in TEXTS:
    h.append(f'<div id="{tid}" class="clip ttl" data-start="{round(st,3)}" data-duration="{d}" data-track-index="6"><span class="tin">{txt}</span></div>')

CUTS = [(s["start"], s["tr"]) for s in SEQ if s["tr"]]
HITS = [S["hook"]["start"] + 1.55, S["drop"]["start"] + 2.05, S["knock"]["start"] + 2.9, S["boom"]["start"] + 0.5]

html = f'''<!doctype html>
<html lang="ar">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1920, height=1080" />
<script src="assets/js/gsap.min.js"></script>
<style>
@font-face {{ font-family: "Lalezar"; src: url(assets/fonts/lalezar.woff2) format("woff2"); }}
@font-face {{ font-family: "Cairo"; font-weight: 900; src: url(assets/fonts/cairo900.woff2) format("woff2"); }}
@font-face {{ font-family: "Mont"; font-weight: 900; src: url(assets/fonts/mont900.woff2) format("woff2"); }}
:root {{ --ground:#0d0505; --orange:#f7931e; --orange-hi:#ffb347; --orange-deep:#e06a0c; --rust:#9c3f06; --red:#b71c1c; --red-dk:#6d0a0a; --gold:#ffc400; --kraft:#a47a4f; }}
* {{ margin:0; padding:0; box-sizing:border-box; }}
html, body {{ width:1920px; height:1080px; overflow:hidden; background:var(--ground); }}
#root {{ position:relative; width:1920px; height:1080px; overflow:hidden; background:var(--ground); font-family:"Lalezar", sans-serif; }}
#cam {{ position:absolute; inset:0; }}
.wrap {{ position:absolute; inset:0; }}
.wrap > video, #mealCard video {{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }}
.orangebg {{ position:absolute; inset:0; overflow:hidden; background:radial-gradient(ellipse 60% 70% at 50% 50%, var(--orange-hi) 0%, var(--orange) 38%, var(--orange-deep) 70%, var(--rust) 100%); }}
.rays {{ position:absolute; left:50%; top:50%; width:3200px; height:3200px; margin:-1600px 0 0 -1600px; background:repeating-conic-gradient(from 0deg, rgba(255,255,255,.15) 0deg 6deg, rgba(255,255,255,0) 6deg 18deg); -webkit-mask-image:radial-gradient(circle,#000 8%,transparent 55%); mask-image:radial-gradient(circle,#000 8%,transparent 55%); }}
.vig {{ position:absolute; inset:0; background:radial-gradient(ellipse 75% 75% at 50% 50%, transparent 55%, rgba(60,15,0,.65) 100%); }}
video.mascot {{ position:absolute; inset:0; width:100%; height:100%; object-fit:contain; }}
#crack {{ position:absolute; inset:0; }}
/* titles */
.ttl {{ position:absolute; left:0; right:0; bottom:120px; text-align:center; direction:rtl; }}
.tin {{ display:inline-block; font-size:150px; line-height:1.1; color:#fff; padding:0 60px 10px; background:linear-gradient(180deg, var(--red) 0%, var(--red-dk) 100%); border-radius:24px; box-shadow:0 18px 50px rgba(0,0,0,.5), inset 0 -10px 0 rgba(0,0,0,.18); text-shadow:0 6px 0 rgba(0,0,0,.25); border:6px solid var(--gold); }}
/* meal card */
#mealCard {{ opacity:0; position:absolute; left:120px; top:200px; width:1080px; height:608px; border-radius:30px; overflow:hidden; border:14px solid #fff; box-shadow:0 30px 80px rgba(60,10,0,.6); }}
#contents {{ position:absolute; right:110px; top:150px; width:560px; direction:rtl; text-align:center; }}
#contTitle {{ font-size:104px; color:#fff; text-shadow:0 6px 0 var(--red-dk); margin-bottom:16px; }}
#chips {{ display:flex; flex-direction:column; gap:14px; align-items:center; }}
.chip {{ font-family:"Cairo"; font-weight:900; font-size:62px; line-height:1.25; color:var(--red-dk); background:#fff; border-radius:60px; padding:2px 56px; box-shadow:0 10px 24px rgba(60,10,0,.35); border:5px solid var(--gold); }}
/* ladder */
#ladder {{ position:absolute; inset:0; }}
.dim {{ position:absolute; inset:0; background:radial-gradient(ellipse 70% 70% at 50% 55%, rgba(109,10,10,.55) 0%, rgba(13,5,5,.85) 100%); }}
#ladTitle {{ position:absolute; top:70px; left:0; right:0; text-align:center; font-size:110px; color:var(--gold); text-shadow:0 6px 0 rgba(0,0,0,.4); direction:rtl; }}
.lad {{ position:absolute; inset:0; }}
.ladimg {{ position:absolute; left:170px; top:250px; width:860px; height:600px; object-fit:contain; filter:drop-shadow(0 40px 50px rgba(0,0,0,.6)); }}
.ladtxt {{ position:absolute; right:150px; top:260px; width:720px; text-align:center; direction:rtl; }}
.ladnum {{ display:flex; justify-content:center; align-items:baseline; gap:24px; }}
.ladnum .n {{ font-family:"Mont"; font-weight:900; font-size:330px; line-height:1; color:var(--gold); text-shadow:0 14px 0 var(--red), 0 30px 60px rgba(0,0,0,.5); }}
.ladnum .u {{ font-size:120px; color:#fff; }}
.ladname {{ margin-top:10px; font-size:120px; color:#fff; background:var(--red); border-radius:22px; display:inline-block; padding:0 46px 8px; border:5px solid var(--gold); }}
#ladBar {{ position:absolute; bottom:60px; left:0; right:0; text-align:center; font-family:"Cairo"; font-weight:900; font-size:60px; color:#fff; direction:rtl; }}
/* mix */
#mixA, #mixB {{ position:absolute; inset:0; direction:rtl; }}
.mtitle {{ position:absolute; top:90px; left:0; right:0; text-align:center; font-size:130px; color:#fff; text-shadow:0 8px 0 var(--red-dk); }}
.mrow {{ position:absolute; top:330px; left:0; right:0; display:flex; justify-content:center; gap:60px; perspective:1600px; }}
.mcard {{ width:540px; padding:30px 20px 40px; background:linear-gradient(180deg, var(--red) 0%, var(--red-dk) 100%); border:8px solid var(--gold); border-radius:34px; text-align:center; box-shadow:0 30px 70px rgba(60,10,0,.55); }}
#mixB .mcard {{ width:480px; }}
.mt {{ font-size:120px; color:var(--gold); line-height:1.2; }}
.md {{ font-family:"Cairo"; font-weight:900; font-size:58px; color:#fff; line-height:1.3; }}
#mixBar {{ position:absolute; bottom:80px; left:0; right:0; text-align:center; font-family:"Cairo"; font-weight:900; font-size:62px; color:#fff; direction:rtl; text-shadow:0 4px 0 var(--red-dk); }}
/* end */
#endLogo {{ position:absolute; left:1100px; top:40px; width:500px; height:650px; filter:drop-shadow(0 30px 40px rgba(60,10,0,.55)); }}
#endShine {{ position:absolute; left:1100px; top:40px; width:500px; height:650px; -webkit-mask-image:url(assets/img/logo.png); mask-image:url(assets/img/logo.png); -webkit-mask-size:100% 100%; mask-size:100% 100%; background:linear-gradient(110deg, transparent 40%, rgba(255,255,255,.85) 50%, transparent 60%); background-size:300% 100%; background-position:120% 0; }}
#cta {{ position:absolute; left:1010px; top:665px; width:680px; text-align:center; font-size:120px; color:var(--red-dk); background:var(--gold); border-radius:26px; padding-bottom:8px; box-shadow:0 16px 40px rgba(60,10,0,.5); direction:rtl; }}
#endBar {{ position:absolute; left:0; right:0; bottom:0; height:190px; background:linear-gradient(180deg, var(--red) 0%, var(--red-dk) 100%); border-top:8px solid var(--gold); display:flex; flex-wrap:wrap; align-content:center; align-items:center; justify-content:center; column-gap:90px; row-gap:4px; direction:rtl; font-family:"Cairo"; font-weight:900; color:#fff; font-size:56px; }}
#ebAddr {{ order:-1; width:100%; text-align:center; font-size:54px; }}
.eb .lbl {{ color:var(--gold); margin-left:18px; }}
.eb span[dir=ltr] {{ font-family:"Mont"; font-weight:900; font-size:60px; }}
#w_end video.mascot {{ left:-420px; }}
/* global overlays */
#frame {{ position:absolute; left:2.5%; top:3.5%; right:2.5%; bottom:3.5%; border:16px solid var(--orange); border-radius:20px; box-shadow:0 0 0 4px var(--red), inset 0 0 0 4px var(--red); }}
#bug {{ position:absolute; left:58px; top:60px; width:118px; height:153px; filter:drop-shadow(0 8px 14px rgba(0,0,0,.5)); }}
.ov {{ position:absolute; inset:0; pointer-events:none; }}
#flashO {{ background:radial-gradient(circle, #fff3d6 0%, var(--orange-hi) 40%, var(--orange) 100%); }}
#flashW {{ background:#fffaf0; }}
#leak {{ background:radial-gradient(ellipse 40% 60% at 50% 50%, rgba(255,220,150,.95) 0%, rgba(255,150,40,.7) 40%, rgba(255,120,0,0) 75%); mix-blend-mode:screen; }}
#streak {{ background:repeating-linear-gradient(0deg, rgba(255,255,255,0) 0px, rgba(255,255,255,0) 14px, rgba(255,230,180,.55) 15px, rgba(255,255,255,0) 22px); }}
#flare {{ position:absolute; left:0; top:50%; width:1920px; height:16px; margin-top:-8px; background:linear-gradient(90deg, transparent, rgba(255,200,120,.0) 10%, #fff 50%, rgba(255,200,120,.0) 90%, transparent); box-shadow:0 0 50px 18px rgba(255,170,60,.8); mix-blend-mode:screen; }}
#crumbs {{ position:absolute; inset:0; }}
.crumb {{ position:absolute; left:960px; top:540px; border-radius:40% 55% 45% 60%; background:radial-gradient(circle at 35% 30%, #ffe08a, #e8a23a 55%, #a85a12); }}
#embers {{ position:absolute; inset:0; }}
.ember {{ position:absolute; border-radius:50%; background:#fff3c4; box-shadow:0 0 12px 4px rgba(255,196,0,.8); }}
#fadeout {{ background:var(--ground); }}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1920" data-height="1080">
<div id="cam">
{chr(10).join(h)}
</div>
<div id="ovl" class="clip" data-start="{S['hook']['start']}" data-duration="{round(TOTAL - S['hook']['start'],3)}" data-track-index="7" data-layout-allow-overflow data-layout-allow-overlap>
<div id="embers"></div>
<div id="frame"></div>
<img id="bug" src="assets/img/logo.png" alt="">
<div id="crumbs"></div>
<div id="streak" class="ov"></div>
<div id="leak" class="ov"></div>
<div id="flare"></div>
<div id="flashW" class="ov"></div>
<div id="flashO" class="ov"></div>
<div id="fadeout" class="ov"></div>
</div>
</div>
<script>
const SEQ = {json.dumps(SEQ)};
const S = Object.fromEntries(SEQ.map(s => [s.id, s]));
const TEXTS = {json.dumps([[a, c, d] for a, b, c, d, e in TEXTS])};
const CUTS = {json.dumps(CUTS)};
const HITS = {json.dumps(HITS)};
const T0 = S.hook.start, TOTAL = {TOTAL};
let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
// particles
const crumbsEl = document.getElementById("crumbs"), embersEl = document.getElementById("embers");
const C = [], E = [];
for (let i = 0; i < 70; i++) {{
  const d = document.createElement("div"); d.className = "crumb";
  const z = 12 + rnd() * 46; d.style.width = z + "px"; d.style.height = z * (0.6 + rnd() * 0.5) + "px";
  d.style.margin = (-z / 2) + "px 0 0 " + (-z / 2) + "px"; crumbsEl.appendChild(d);
  const a = rnd() * Math.PI * 2, r = 600 + rnd() * 900;
  C.push({{ d, x: Math.cos(a) * r, y: Math.sin(a) * r * 0.75, rot: rnd() * 720 - 360, s: 0.6 + rnd() * 1.6 }});
}}
for (let i = 0; i < 45; i++) {{
  const d = document.createElement("div"); d.className = "ember";
  const z = 3 + rnd() * 7; d.style.width = d.style.height = z + "px";
  d.style.left = (rnd() * 1920) + "px"; d.style.top = (rnd() * 1080) + "px"; embersEl.appendChild(d);
  E.push({{ d, dy: 300 + rnd() * 500, dx: rnd() * 160 - 80, ph: rnd() * 6 }});
}}
gsap.set(C.map(c => c.d), {{ opacity: 0 }});
gsap.set(["#flashO", "#flashW", "#leak", "#streak", "#fadeout"], {{ opacity: 0 }});
gsap.set("#flare", {{ opacity: 0, scaleX: 0 }});
gsap.set(".ttl .tin", {{ opacity: 0 }});
gsap.set(".lad", {{ opacity: 0 }});
gsap.set(".chip", {{ opacity: 0 }});
gsap.set(".mcard", {{ opacity: 0 }});
gsap.set(["#mixA", "#mixB"], {{ opacity: 0 }});
gsap.set(["#endLogo", "#cta", "#endBar"], {{ opacity: 0 }});
gsap.set("#crackg", {{ opacity: 0 }});
gsap.set("#frame", {{ opacity: 0 }});
gsap.set("#bug", {{ opacity: 0 }});

const tl = gsap.timeline({{ paused: true }});

// persistent brand frame + logo bug
tl.to("#frame", {{ opacity: 1, duration: 0.3 }}, T0 + 0.1).to("#bug", {{ opacity: 1, duration: 0.3 }}, T0 + 0.4)
  .to("#bug", {{ opacity: 0, duration: 0.3 }}, S.end.start - 0.3)
  .to("#frame", {{ opacity: 0, duration: 0.3 }}, S.end.start - 0.2);

// ambient: rays spin, embers drift (loops built from deterministic segments)
document.querySelectorAll(".rays").forEach((r) => tl.fromTo(r, {{ rotation: 0 }}, {{ rotation: 40, duration: TOTAL, ease: "none" }}, 0));
E.forEach((e) => {{
  for (let k = T0 + e.ph; k < TOTAL - 3; k += 6) {{
    tl.fromTo(e.d, {{ opacity: 0, x: 0, y: 0 }}, {{ opacity: 1, duration: 0.4, immediateRender: false }}, k)
      .to(e.d, {{ y: -e.dy, x: e.dx, duration: 3.5, ease: "none" }}, k)
      .to(e.d, {{ opacity: 0, duration: 0.6 }}, k + 2.9);
  }}
}});

// every video wrapper: slow push-in for life
SEQ.forEach((s) => {{
  if (s.kind === "v") tl.fromTo("#w_" + s.id, {{ scale: 1.0 }}, {{ scale: 1.06, duration: s.d, ease: "none" }}, s.start);
}});

// transitions
function burst(T) {{
  C.forEach((c) => {{
    tl.fromTo(c.d, {{ x: 0, y: 0, rotation: 0, scale: 0.3, opacity: 1 }}, {{ x: c.x, y: c.y, rotation: c.rot, scale: c.s, duration: 1.0, ease: "expo.out", immediateRender: false }}, T)
      .to(c.d, {{ opacity: 0, duration: 0.35 }}, T + 0.7);
  }});
}}
function shake(T, a) {{
  [[a, -a * .7], [-a * .9, a * .6], [a * .6, a * .5], [-a * .4, -a * .3], [a * .2, a * .2], [0, 0]].forEach((p, i) =>
    tl.to("#cam", {{ x: p[0], y: p[1], duration: 0.035, ease: "none" }}, T + i * 0.035));
}}
CUTS.forEach(([T, kind]) => {{
  const inId = "#" + "w_" + SEQ.find((s) => s.start === T).id;
  if (kind === "flashO" || kind === "flashW") {{
    const el = kind === "flashO" ? "#flashO" : "#flashW";
    tl.fromTo(el, {{ opacity: 0 }}, {{ opacity: 1, duration: 0.12, ease: "power2.in", immediateRender: false }}, T - 0.12)
      .to(el, {{ opacity: 0, duration: 0.35, ease: "power2.out" }}, T);
    tl.fromTo(inId, {{ scale: 1.18 }}, {{ scale: 1.0, duration: 0.5, ease: "expo.out", immediateRender: false }}, T);
  }} else if (kind === "crumb") {{
    burst(T - 0.25);
    tl.fromTo("#flashO", {{ opacity: 0 }}, {{ opacity: 0.6, duration: 0.08, immediateRender: false }}, T - 0.08).to("#flashO", {{ opacity: 0, duration: 0.3 }}, T);
    tl.fromTo(inId, {{ scale: 1.25, rotation: -3 }}, {{ scale: 1.0, rotation: 0, duration: 0.6, ease: "expo.out", immediateRender: false }}, T);
  }} else if (kind === "whip") {{
    tl.fromTo("#streak", {{ opacity: 0, x: 0 }}, {{ opacity: 1, duration: 0.1, immediateRender: false }}, T - 0.1).to("#streak", {{ opacity: 0, duration: 0.2 }}, T + 0.05);
    tl.fromTo(inId, {{ x: 900, scale: 1.1 }}, {{ x: 0, scale: 1.0, duration: 0.35, ease: "expo.out", immediateRender: false }}, T);
    tl.fromTo("#flare", {{ opacity: 0, scaleX: 0 }}, {{ opacity: 1, scaleX: 1, duration: 0.12, immediateRender: false }}, T - 0.05).to("#flare", {{ opacity: 0, duration: 0.35 }}, T + 0.07);
  }} else if (kind === "zoom") {{
    tl.fromTo(inId, {{ scale: 0.55, rotation: 6 }}, {{ scale: 1.0, rotation: 0, duration: 0.55, ease: "back.out(1.6)", immediateRender: false }}, T);
    tl.fromTo("#flashO", {{ opacity: 0 }}, {{ opacity: 0.75, duration: 0.08, immediateRender: false }}, T - 0.08).to("#flashO", {{ opacity: 0, duration: 0.25 }}, T);
  }} else if (kind === "leak") {{
    tl.fromTo("#leak", {{ opacity: 0, x: -1400, scale: 1.4 }}, {{ opacity: 1, x: 0, duration: 0.35, ease: "power2.in", immediateRender: false }}, T - 0.35)
      .to("#leak", {{ x: 1400, opacity: 0, duration: 0.45, ease: "power2.out" }}, T);
    tl.fromTo(inId, {{ scale: 1.12 }}, {{ scale: 1.0, duration: 0.6, ease: "expo.out", immediateRender: false }}, T);
  }}
}});
// impact hits: shake + flare + crumbs
HITS.forEach((T, i) => {{
  shake(T, i === 3 ? 22 : 16);
  tl.fromTo("#flare", {{ opacity: 0, scaleX: 0 }}, {{ opacity: 1, scaleX: 1, duration: 0.1, immediateRender: false }}, T).to("#flare", {{ opacity: 0, duration: 0.4 }}, T + 0.12);
  if (i !== 2) burst(T);
}});
// knock section: crack
tl.fromTo("#crackg", {{ opacity: 0, scale: 0.2, transformOrigin: "1180px 420px" }}, {{ opacity: 0.95, scale: 1, duration: 0.18, ease: "expo.out", immediateRender: false }}, S.knock.start + 2.9);

// titles: slam
TEXTS.forEach(([id, st, d]) => {{
  const el = "#" + id + " .tin";
  tl.fromTo(el, {{ opacity: 0, scale: 2.4, rotation: -4 }}, {{ opacity: 1, scale: 1, rotation: 0, duration: 0.28, ease: "power4.in", immediateRender: false }}, st)
    .to(el, {{ scale: 1.06, duration: 0.12, ease: "power2.out" }}, st + 0.28)
    .to(el, {{ scale: 1, duration: 0.4, ease: "elastic.out(1,0.5)" }}, st + 0.4)
    .to(el, {{ opacity: 0, y: 40, duration: 0.25, ease: "power2.in" }}, st + d - 0.28);
}});

// contents card
{{
  const st = S.meal.start;
  tl.set("#mealCard", {{ opacity: 1 }}, st).set("#mealCard", {{ opacity: 0 }}, st + S.meal.d);
  tl.fromTo("#mealCard", {{ x: -900, rotation: -8 }}, {{ x: 0, rotation: 0, duration: 0.6, ease: "expo.out", immediateRender: false }}, st);
  tl.fromTo("#contTitle", {{ opacity: 0, y: -60 }}, {{ opacity: 1, y: 0, duration: 0.4, ease: "back.out(2)", immediateRender: false }}, st + 0.3);
  document.querySelectorAll(".chip").forEach((c, i) =>
    tl.fromTo(c, {{ opacity: 0, x: 300, scale: 0.6 }}, {{ opacity: 1, x: 0, scale: 1, duration: 0.35, ease: "back.out(2.2)", immediateRender: false }}, st + 0.8 + i * 0.35));
}}

// ladder
{{
  const st = S.ladder.start, step = (S.ladder.d - 0.6) / {len(LADDER)};
  tl.fromTo("#ladTitle", {{ opacity: 0, y: -80 }}, {{ opacity: 1, y: 0, duration: 0.4, ease: "back.out(2)", immediateRender: false }}, st + 0.1);
  for (let i = 0; i < {len(LADDER)}; i++) {{
    const t = st + 0.3 + i * step, id = "#lad" + i;
    tl.set(id, {{ opacity: 1 }}, t)
      .fromTo(id + " .ladimg", {{ x: -700, rotation: -12, scale: 0.7 }}, {{ x: 0, rotation: 0, scale: 1, duration: 0.4, ease: "expo.out", immediateRender: false }}, t)
      .fromTo(id + " .n", {{ scale: 3, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.25, ease: "power4.in", immediateRender: false }}, t + 0.05)
      .fromTo(id + " .u", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.2, immediateRender: false }}, t + 0.25)
      .fromTo(id + " .ladname", {{ y: 80, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.3, ease: "back.out(2)", immediateRender: false }}, t + 0.2);
    if (i < {len(LADDER) - 1}) tl.to(id, {{ opacity: 0, duration: 0.12 }}, t + step - 0.12);
    tl.fromTo("#flashO", {{ opacity: 0 }}, {{ opacity: 0.35, duration: 0.05, immediateRender: false }}, t + 0.28).to("#flashO", {{ opacity: 0, duration: 0.2 }}, t + 0.33);
  }}
}}

// mix / strips
{{
  const st = S.mix.start, half = S.mix.d / 2;
  tl.set("#mixA", {{ opacity: 1 }}, st).to("#mixA", {{ opacity: 0, duration: 0.15 }}, st + half - 0.15).set("#mixB", {{ opacity: 1 }}, st + half);
  tl.fromTo("#mixA .mtitle", {{ scale: 2, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.3, ease: "power4.in", immediateRender: false }}, st + 0.1);
  tl.fromTo("#mixB .mtitle", {{ scale: 2, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.3, ease: "power4.in", immediateRender: false }}, st + half + 0.05);
  document.querySelectorAll("#mixA .mcard").forEach((c, i) =>
    tl.fromTo(c, {{ opacity: 0, rotationY: 90 }}, {{ opacity: 1, rotationY: 0, duration: 0.45, ease: "back.out(1.8)", immediateRender: false }}, st + 0.5 + i * 0.3));
  document.querySelectorAll("#mixB .mcard").forEach((c, i) =>
    tl.fromTo(c, {{ opacity: 0, rotationY: -90 }}, {{ opacity: 1, rotationY: 0, duration: 0.45, ease: "back.out(1.8)", immediateRender: false }}, st + half + 0.4 + i * 0.25));
  tl.fromTo("#mixBar", {{ opacity: 0, y: 40 }}, {{ opacity: 1, y: 0, duration: 0.4, immediateRender: false }}, st + 1.2);
}}

// end card
{{
  const st = S.end.start;
  tl.fromTo("#endLogo", {{ opacity: 0, scale: 3, rotation: -8 }}, {{ opacity: 1, scale: 1, rotation: 0, duration: 0.3, ease: "power4.in", immediateRender: false }}, st + 0.3);
  shake(st + 0.6, 18); burst(st + 0.6);
  tl.to("#endLogo", {{ scale: 1.06, duration: 0.12 }}, st + 0.6).to("#endLogo", {{ scale: 1, duration: 0.5, ease: "elastic.out(1.1,0.45)" }}, st + 0.72);
  tl.fromTo("#cta", {{ opacity: 0, scale: 0.4 }}, {{ opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2.4)", immediateRender: false }}, st + 1.1);
  tl.fromTo("#endBar", {{ opacity: 0, y: 160 }}, {{ opacity: 1, y: 0, duration: 0.45, ease: "expo.out", immediateRender: false }}, st + 1.4);
  [0, 1, 2].forEach((i) => tl.fromTo(["#ebPhone", "#ebWa", "#ebAddr"][i], {{ scale: 1 }}, {{ scale: 1.12, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.inOut", immediateRender: false }}, st + 2.4 + i * 1.0));
  tl.fromTo("#endShine", {{ backgroundPosition: "120% 0" }}, {{ backgroundPosition: "-40% 0", duration: 0.7, ease: "power2.inOut", immediateRender: false }}, st + 2.0);
  tl.fromTo("#endShine", {{ backgroundPosition: "120% 0" }}, {{ backgroundPosition: "-40% 0", duration: 0.7, ease: "power2.inOut", immediateRender: false }}, st + 5.0);
  tl.fromTo("#cta", {{ scale: 1 }}, {{ scale: 1.08, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }}, st + 4.2);
  tl.to("#endv", {{ x: -900, duration: 0.4, ease: "power3.in" }}, st + 5.35);
  tl.fromTo("#fadeout", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4, immediateRender: false }}, TOTAL - 0.45);
}}

window.__timelines = window.__timelines || {{}};
window.__timelines["main"] = tl;
tl.seek(0);
</script>
</body>
</html>
'''
open("index.html", "w").write(html)
print("TOTAL", TOTAL)
for s in SEQ: print(f'{s["start"]:7.2f} {s["d"]:5.2f} {s["id"]} {s["tr"]}')
