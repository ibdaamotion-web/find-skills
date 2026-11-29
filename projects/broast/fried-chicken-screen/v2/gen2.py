#!/usr/bin/env python3
"""Build v2 HyperFrames overlay (kinetic type, light FX, logo, rooster, end card) on top of base_full.mp4."""
import json, os

TL = json.load(open("base_full.timeline.json"))
N = {s["note"]: s for s in TL}
TOTAL = round(TL[-1]["start"] + TL[-1]["d"], 3)

def at(note, off):
    return round(N[note]["start"] + off, 3)

def end(note, pad=0.35):
    return round(N[note]["start"] + N[note]["d"] - pad, 3)

# kinetic text cues: id, lines [(text, cls, size)], top, anim, t_in, t_out
CUES = [
    ("c_rb", [("جاهز", "fill", 190), ("للقرمشة؟", "gold", 190)], 30, "words", at("rooster box", 0.3), at("rooster box", 2.25)),
    ("c_hook1", [("القرمشة دي", "fill", 210)], 360, "rise", at("hook float", 0.25), end("hook float", 0.05)),
    ("c_hook2", [("بتتشاف!", "gold", 330)], 300, "slam", at("hook splash", 0.2), end("hook splash", 0.1)),
    ("c_spice", [("سر", "fill", 240), ("التتبيلة", "gold", 240)], 330, "words", at("spice", 0.9), end("spice")),
    ("c_oil", [("في الزيت", "fill", 190), ("السخن", "gold", 190)], 620, "words", at("oil", 0.5), end("oil", 0.2)),
    ("c_rise", [("دهبي", "gold", 280)], 130, "slam", at("rise", 1.0), end("rise")),
    ("c_rise2", [("ومقرمش", "fill", 210)], 480, "slide", at("rise", 1.5), end("rise")),
    ("c_split", [("وطري", "fill", 190), ("من", "fill", 190), ("جوّه", "gold", 190)], 650, "words", at("split", 1.0), end("split")),
    ("c_vortex", [("قرمشة في", "fill", 190), ("كل قطمة", "gold", 190)], 380, "words", at("vortex", 0.7), end("vortex", 0.25)),
    ("c_hot", [("صوص حار", "gold", 230), ("يولّع", "fill", 230)], 120, "words", at("hot sauce", 1.0), end("hot sauce")),
    ("c_garlic", [("تومية", "gold", 220), ("على الاستربس", "fill", 220)], 120, "words", at("garlic drizzle", 1.0), end("garlic drizzle")),
    ("c_strips1", [("وجبات", "fill", 210), ("المكس", "gold", 210)], 150, "words", at("strips", 0.8), end("strips")),
    ("c_strips2", [("والاستربس", "gold", 210)], 760, "slam", at("strips", 1.6), end("strips")),
    ("c_box1", [("وجبات", "fill", 240), ("البروست", "gold", 240)], 110, "words", at("box orbit", 0.7), end("box orbit")),
    ("c_box2", [("من قطعتين", "fill", 150), ("لحد", "fill", 150), ("12 قطعة", "gold", 150)], 690, "words", at("box orbit", 2.2), end("box orbit")),
    ("c_meal1", [("وكل وجبة", "fill", 180), ("معاها", "gold", 180)], 90, "words", at("box sauces", 0.6), end("box sauces")),
    ("c_meal2", [("بطاطس", "fill", 100), ("•", "gold", 100), ("رز", "fill", 100), ("•", "gold", 100), ("عيش", "fill", 100), ("•", "gold", 100),
                 ("كولسلو", "fill", 100), ("•", "gold", 100), ("تومية", "fill", 100), ("•", "gold", 100), ("كاتشب", "fill", 100)], 880, "words", at("box sauces", 1.6), end("box sauces")),
]
LEAKS = [s["start"] for s in TL[1:]]  # every cut gets a soft light sweep
BOOM = at("box boom + logo", 1.7)
PLATE = N["rooster plate"]
PB = N["rooster box"]
ENDS = N["end bg"]

def cue_html(cid, lines, top):
    spans = "".join(f'<span class="w {c}" style="font-size:{z}px">{t}</span>' for t, c, z in lines)
    return f'<div id="{cid}" class="kt" style="top:{top}px">{spans}</div>'

cues_html = "\n".join(cue_html(c[0], c[1], c[2]) for c in CUES)
cue_js = json.dumps([[c[0], c[3], c[4], c[5]] for c in CUES])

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
:root {{ --orange:#f7931e; --hi:#ffb347; --red:#b71c1c; --redk:#4a0606; --gold:#ffc400; }}
* {{ margin:0; padding:0; box-sizing:border-box; }}
html, body {{ width:1920px; height:1080px; overflow:hidden; background:#0d0505; }}
#root {{ position:relative; width:1920px; height:1080px; overflow:hidden; font-family:"Lalezar", sans-serif; }}
#base {{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }}
#fx {{ position:absolute; inset:0; }}
.ov {{ position:absolute; inset:0; pointer-events:none; }}
#vig {{ background:radial-gradient(ellipse 80% 80% at 50% 50%, transparent 60%, rgba(30,6,0,.5) 100%); }}
#strobe {{ background:#fff; }}
.leak {{ position:absolute; width:1700px; height:1700px; border-radius:50%; mix-blend-mode:screen;
  background:radial-gradient(circle, rgba(255,240,200,.85) 0%, rgba(255,170,60,.6) 28%, rgba(255,110,0,.2) 55%, rgba(255,90,0,0) 70%); }}
#flare {{ position:absolute; left:-200px; top:50%; width:2320px; height:10px; margin-top:-5px; mix-blend-mode:screen;
  background:linear-gradient(90deg, transparent, rgba(255,190,90,.6) 30%, #fff 50%, rgba(255,190,90,.6) 70%, transparent);
  box-shadow:0 0 40px 14px rgba(255,160,40,.85), 0 0 140px 40px rgba(255,120,0,.45); }}
.kt {{ position:absolute; left:60px; right:60px; text-align:center; direction:rtl; line-height:1.05; }}
.kt .w {{ display:inline-block; margin:0 14px; }}
#c_meal2 {{ white-space:nowrap; left:0; right:0; }}
.fill {{ color:#fff; -webkit-text-stroke:12px var(--redk); paint-order:stroke fill; text-shadow:0 12px 0 var(--redk), 0 28px 60px rgba(0,0,0,.55); }}
.gold {{ color:var(--gold); -webkit-text-stroke:12px var(--redk); paint-order:stroke fill; text-shadow:0 12px 0 var(--redk), 0 28px 60px rgba(0,0,0,.55); }}
.echo {{ position:absolute; left:0; right:0; top:300px; text-align:center; direction:rtl; font-size:330px; line-height:1.05; color:transparent; -webkit-text-stroke:5px var(--gold); }}
/* logo */
#logoWrap {{ position:absolute; left:50%; top:50%; width:520px; height:676px; margin:-338px 0 0 -260px; }}
#logoWrap img {{ width:100%; height:100%; filter:drop-shadow(0 30px 40px rgba(40,6,0,.6)); }}
#logoShine {{ position:absolute; inset:0; -webkit-mask-image:url(assets/img/logo.png); mask-image:url(assets/img/logo.png); -webkit-mask-size:100% 100%; mask-size:100% 100%;
  background:linear-gradient(110deg, transparent 40%, rgba(255,255,255,.85) 50%, transparent 60%); background-size:300% 100%; background-position:120% 0; }}
.ring {{ position:absolute; left:50%; top:50%; width:400px; height:400px; margin:-200px 0 0 -200px; border-radius:50%; border:16px solid rgba(255,240,200,.9); }}
/* rooster plate */
#plate, #plateB {{ position:absolute; inset:0; overflow:hidden; background:radial-gradient(ellipse 60% 70% at 50% 50%, #ffb347 0%, #f7931e 38%, #e06a0c 70%, #9c3f06 100%); }}
#rays, #raysB {{ position:absolute; left:50%; top:50%; width:3200px; height:3200px; margin:-1600px 0 0 -1600px;
  background:repeating-conic-gradient(from 0deg, rgba(255,255,255,.16) 0deg 6deg, rgba(255,255,255,0) 6deg 18deg);
  -webkit-mask-image:radial-gradient(circle,#000 8%,transparent 55%); mask-image:radial-gradient(circle,#000 8%,transparent 55%); }}
#knock, #thumbs, #rbox {{ position:absolute; inset:0; width:100%; height:100%; object-fit:contain; }}
#crack {{ position:absolute; inset:0; }}
/* end */
#endLogo {{ position:absolute; left:1130px; top:40px; width:470px; height:611px; filter:drop-shadow(0 30px 40px rgba(40,6,0,.6)); }}
#cta {{ position:absolute; left:1035px; top:650px; width:660px; text-align:center; font-size:118px; line-height:1.15; direction:rtl; }}
#endBar {{ position:absolute; left:0; right:0; bottom:0; height:190px; background:linear-gradient(180deg, rgba(183,28,28,.96) 0%, rgba(74,6,6,.98) 100%); border-top:8px solid var(--gold);
  display:flex; flex-wrap:wrap; align-content:center; justify-content:center; column-gap:90px; row-gap:4px; direction:rtl; font-family:"Cairo"; font-weight:900; color:#fff; font-size:56px; }}
#ebAddr {{ order:-1; width:100%; text-align:center; font-size:54px; }}
.lbl {{ color:var(--gold); margin-left:18px; }}
.num {{ font-family:"Mont"; font-weight:900; font-size:60px; }}
#thumbs {{ left:-440px; }}
#bug {{ position:absolute; right:48px; top:40px; width:118px; height:153px; filter:drop-shadow(0 8px 16px rgba(0,0,0,.55)); }}
#fade {{ background:#0d0505; }}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1920" data-height="1080">
<video id="base" class="clip" src="assets/v/base.mp4" data-start="0" data-duration="{TOTAL}" data-track-index="0" muted playsinline></video>
<div id="plateB" class="clip" data-start="{PB['start']}" data-duration="{PB['d']}" data-track-index="1" data-layout-allow-overflow><div id="raysB"></div></div>
<video id="rbox" class="clip" src="assets/v/rbox.webm" data-start="{PB['start']}" data-duration="{PB['d']}" data-track-index="2" muted playsinline></video>
<div id="plate" class="clip" data-start="{PLATE['start']}" data-duration="{PLATE['d']}" data-track-index="1" data-layout-allow-overflow><div id="rays"></div>
<div id="crack"><svg viewBox="0 0 1920 1080" width="1920" height="1080"><g id="crackg" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round">
<path d="M1180 420 L1300 300 L1380 330 L1520 180"/><path d="M1180 420 L1350 470 L1480 440 L1700 520"/><path d="M1180 420 L1240 560 L1210 700 L1290 860"/>
<path d="M1180 420 L1060 330 L980 360 L860 220"/><path d="M1180 420 L1050 520 L930 510 L760 640"/><path d="M1300 300 L1330 230"/><path d="M1350 470 L1380 560"/><circle cx="1180" cy="420" r="26"/></g></svg></div></div>
<video id="knock" class="clip" src="assets/v/knock.webm" data-start="{PLATE['start']}" data-duration="{PLATE['d']}" data-media-start="0.6" data-track-index="2" muted playsinline></video>
<video id="thumbs" class="clip" src="assets/v/thumbs.webm" data-start="{ENDS['start']}" data-duration="{min(ENDS['d'], 5.8)}" data-track-index="2" muted playsinline></video>
<div id="fx" class="clip" data-start="0" data-duration="{TOTAL}" data-track-index="3" data-layout-allow-overflow data-layout-allow-overlap>
<div id="vig" class="ov"></div>
<div id="L1" class="leak"></div><div id="L2" class="leak"></div>
<div id="flare"></div>
<div id="e1" class="echo">بتتشاف!</div><div id="e2" class="echo">بتتشاف!</div>
{cues_html}
<div id="r1" class="ring"></div><div id="r2" class="ring"></div>
<div id="logoWrap"><img src="assets/img/logo.png" alt="Broast Chicken"><div id="logoShine"></div></div>
<img id="bug" src="assets/img/logo.png" alt="">
<img id="endLogo" src="assets/img/logo.png" alt="">
<div id="cta"><span class="gold">اطلب دلوقتي</span></div>
<div id="endBar"><div id="ebAddr">الزرقا – كوبري المركز – بجوار فرع فوري</div>
<div><span class="lbl">تليفون</span><span class="num" dir="ltr">01029215423</span></div>
<div><span class="lbl">واتساب</span><span class="num" dir="ltr">01127923862</span></div></div>
<div id="strobe" class="ov"></div>
<div id="fade" class="ov"></div>
</div>
</div>
<script>
const CUES = {cue_js};
const LEAKS = {json.dumps(LEAKS)};
const PBD = {PB['d']};
const BOOM = {BOOM}, PS = {PLATE['start']}, PD = {PLATE['d']}, ES = {ENDS['start']}, ED = {ENDS['d']}, TOTAL = {TOTAL};
const SPLASH = {at("hook splash", 0.2)};
gsap.set([".kt", ".kt .w", ".echo", ".ring", "#logoWrap", "#bug", "#endLogo", "#cta", "#endBar", "#strobe", "#fade", ".leak", "#flare", "#crackg"], {{ opacity: 0 }});
const tl = gsap.timeline({{ paused: true }});
const ni = {{ immediateRender: false }};

// soft light sweep on every cut
LEAKS.forEach((t, i) => {{
  const L = i % 2 ? "#L2" : "#L1", fx = i % 2 ? 1800 : -1500, tx = i % 2 ? -1400 : 1700, y = [-400, 0, -650, 150][i % 4];
  tl.fromTo(L, {{ x: fx, y, opacity: 0, scale: 0.8 }}, {{ x: (fx + tx) / 2, opacity: 0.9, scale: 1.15, duration: 0.35, ease: "sine.in", ...ni }}, t - 0.35)
    .to(L, {{ x: tx, opacity: 0, scale: 0.9, duration: 0.55, ease: "sine.out" }}, t);
}});

// kinetic text
CUES.forEach(([id, anim, tin, tout]) => {{
  const el = "#" + id, words = document.querySelectorAll(el + " .w");
  tl.set(el, {{ opacity: 1 }}, tin);
  if (anim === "slam") {{
    tl.fromTo(words, {{ opacity: 0, scale: 3, rotation: -5 }}, {{ opacity: 1, scale: 1, rotation: 0, duration: 0.24, ease: "power4.in", ...ni }}, tin)
      .to(words, {{ scale: 1.07, duration: 0.08 }}, tin + 0.24).to(words, {{ scale: 1, duration: 0.45, ease: "elastic.out(1.1,0.45)" }}, tin + 0.32);
  }} else if (anim === "words") {{
    words.forEach((w, i) => tl.fromTo(w, {{ opacity: 0, y: 120, scale: 0.5 }}, {{ opacity: 1, y: 0, scale: 1, duration: 0.32, ease: "back.out(2.4)", ...ni }}, tin + i * 0.2));
  }} else if (anim === "rise") {{
    tl.fromTo(words, {{ opacity: 0, y: 80, scaleX: 1.4 }}, {{ opacity: 1, y: 0, scaleX: 1, duration: 0.6, ease: "expo.out", ...ni }}, tin);
  }} else if (anim === "slide") {{
    tl.fromTo(words, {{ opacity: 0, x: 900 }}, {{ opacity: 1, x: 0, duration: 0.4, ease: "expo.out", ...ni }}, tin);
  }}
  tl.to(words, {{ scale: "+=0.05", duration: Math.max(0.2, tout - tin - 0.6), ease: "none" }}, tin + 0.6);
  tl.to(el, {{ opacity: 0, y: -60, duration: 0.28, ease: "power2.in" }}, tout);
}});

// hook splash: strobe + echoes + flare
tl.fromTo("#strobe", {{ opacity: 0.7 }}, {{ opacity: 0, duration: 0.12, ...ni }}, SPLASH);
["#e1", "#e2"].forEach((e, i) => tl.fromTo(e, {{ opacity: 0.9, scale: 1 }}, {{ opacity: 0, scale: 1.6 + i * 0.4, duration: 0.7, ease: "expo.out", ...ni }}, SPLASH + 0.24 + i * 0.08));
tl.fromTo("#flare", {{ opacity: 1, scaleX: 0.1 }}, {{ opacity: 0, scaleX: 1.3, duration: 0.5, ease: "expo.out", ...ni }}, SPLASH + 0.2);

// logo out of the box explosion, then flies to the corner bug
tl.fromTo("#logoWrap", {{ opacity: 0, scale: 0.2, rotation: -20 }}, {{ opacity: 1, scale: 1.12, rotation: 0, duration: 0.35, ease: "back.out(2)", ...ni }}, BOOM)
  .to("#logoWrap", {{ scale: 1, duration: 0.5, ease: "elastic.out(1,0.5)" }}, BOOM + 0.35)
  .fromTo(".ring", {{ opacity: 0.9, scale: 0.5 }}, {{ opacity: 0, scale: 4.5, duration: 0.8, ease: "expo.out", stagger: 0.1, ...ni }}, BOOM + 0.05)
  .fromTo("#flare", {{ opacity: 1, scaleX: 0.1 }}, {{ opacity: 0, scaleX: 1.3, duration: 0.6, ease: "expo.out", ...ni }}, BOOM + 0.05)
  .fromTo("#logoShine", {{ backgroundPosition: "120% 0" }}, {{ backgroundPosition: "-40% 0", duration: 0.8, ease: "power2.inOut", ...ni }}, BOOM + 1.0)
  .to("#logoWrap", {{ x: 853, y: -424, scale: 0.227, duration: 0.6, ease: "power3.inOut" }}, BOOM + 3.0)
  .set("#logoWrap", {{ opacity: 0 }}, BOOM + 3.6).set("#bug", {{ opacity: 1 }}, BOOM + 3.6);

// hook: rooster thrusts the box, chicken bursts at camera
tl.fromTo("#raysB", {{ rotation: 0 }}, {{ rotation: 30, duration: PBD, ease: "none", ...ni }}, 0);
tl.fromTo("#strobe", {{ opacity: 0.55 }}, {{ opacity: 0, duration: 0.12, ...ni }}, 2.3);
tl.fromTo("#flare", {{ opacity: 1, scaleX: 0.1 }}, {{ opacity: 0, scaleX: 1.3, duration: 0.5, ease: "expo.out", ...ni }}, 2.3);
// rooster plate: rays + crack on the knock
tl.fromTo("#rays", {{ rotation: 0 }}, {{ rotation: 25, duration: PD, ease: "none", ...ni }}, PS);
tl.fromTo("#crackg", {{ opacity: 0, scale: 0.2, transformOrigin: "1180px 420px" }}, {{ opacity: 0.95, scale: 1, duration: 0.18, ease: "expo.out", ...ni }}, PS + 2.3);
tl.fromTo("#strobe", {{ opacity: 0.5 }}, {{ opacity: 0, duration: 0.1, ...ni }}, PS + 2.3);

// end card
tl.to("#bug", {{ opacity: 0, duration: 0.3 }}, ES);
tl.fromTo("#endLogo", {{ opacity: 0, scale: 2.6, rotation: -8 }}, {{ opacity: 1, scale: 1, rotation: 0, duration: 0.3, ease: "power4.in", ...ni }}, ES + 0.4)
  .to("#endLogo", {{ scale: 1.06, duration: 0.1 }}, ES + 0.7).to("#endLogo", {{ scale: 1, duration: 0.5, ease: "elastic.out(1.1,0.45)" }}, ES + 0.8)
  .fromTo("#cta", {{ opacity: 0, scale: 0.4 }}, {{ opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2.4)", ...ni }}, ES + 1.1)
  .fromTo("#endBar", {{ opacity: 0, y: 200 }}, {{ opacity: 1, y: 0, duration: 0.5, ease: "expo.out", ...ni }}, ES + 1.4)
  .fromTo("#cta", {{ scale: 1 }}, {{ scale: 1.08, duration: 0.35, yoyo: true, repeat: 5, ease: "sine.inOut", ...ni }}, ES + 2.5)
  .fromTo("#thumbs", {{ x: 0 }}, {{ x: -900, duration: 0.45, ease: "power3.in", ...ni }}, ES + 5.3)
  .fromTo("#fade", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.5, ...ni }}, TOTAL - 0.55);

window.__timelines = window.__timelines || {{}};
window.__timelines["main"] = tl;
tl.seek(0);
</script>
</body>
</html>
'''
open("hf/index.html", "w").write(html)
print("TOTAL", TOTAL)
