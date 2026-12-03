"""Video 1 spec (burns / toothpaste) -> html/v1.json. Times written in VO time; OFF added for the cover."""
import json, pathlib
from icons import ICONS
ROOT = pathlib.Path(__file__).resolve().parent.parent
OFF = 0.5            # cover frame before the VO starts
VO_END = 54.9
MAP = json.load(open(ROOT / "vo/v1.map.json"))
def M(t):
    sh = 0.0
    for c0, c1 in MAP["cuts"]:
        if t >= c1: sh += c1 - c0
        elif t > c0: return round((c0 - sh) * MAP.get("scale", 1), 3)
    return round((t - sh) * MAP.get("scale", 1), 3)

# ---- corrected words (spelling fixed from the script; whisper times kept)
raw = json.load(open(ROOT / "vo/v1.words.json"))
fix = {"بيكمل": "بيكمّل", "انك": "إنك", "اول": "أول", "ايدك": "إيدك", "جوا": "جوه", "اعمق": "أعمق",
       "بيأزي": "بيأذي", "جلد": "الجلد", "اكتر": "أكتر", "الصح": "الصح،", "جرية": "جارية", "فترة": "فاترة",
       "وساعة": "والساعة", "لقيت": "الإيد", "بلاستك": "بلاستيك", "نظيف": "نضيف", "او": "أو",
       "فورا": "فورًا", "بتموت": "بتموّت", "الف": "ألف", "انسان": "إنسان", "واغلبها": "وأغلبها"}
W = []
for x in raw:
    w, s = x["w"], x["s"]
    if w == "22":  W += [("اتنين…", s), ("عشرين!", s + 0.36)]; continue
    if w == "وما": W.append(("ومتفقعش", s)); continue
    if w == "تفعش": continue
    W.append((fix.get(w, w), s))
SIZES = [4,2,3,4, 4,3,4,2, 4,4,3,2, 2,3, 3,3,3,3, 4,1, 3,4,2,2,3, 3,3,3,3, 3,3,2,4, 2,3, 4,2,3,5]
caps, i = [], 0
for n in SIZES:
    caps.append({"w": [[w, round(M(s) + OFF, 2)] for w, s in W[i:i+n]]}); i += n
assert i == len(W), (i, len(W))
for a, b in zip(caps, caps[1:]):
    last = a["w"][-1][1]; nxt = b["w"][0][1]
    a["end"] = nxt if nxt - last < 1.2 else last + 0.9
caps[-1]["end"] = M(VO_END) + OFF + 0.3

L = []; SH = []
def add(**k):
    for key in ("t0", "t1", "c0"):
        if key in k and k[key] is not None:
            k[key] = round((k[key] if k[key] < 0 else M(k[key])) + OFF - (0.18 if key == "t1" and k[key] < END else 0), 3)
    for it in k.get("items", []): it["t"] = round(M(it["t"]) + OFF, 3)
    if "words" in k: k["words"] = [w if w == "/" else [w[0], round(M(w[1]) + OFF, 3)] + w[2:] for w in k["words"]]
    L.append(k)
def shake(t, amp=20, d=0.45): SH.append([round(M(t) + OFF, 3), d, amp])
END = 99
HOOK = [["معجون", 0.0], ["السنان", 0.62], "/", ["على", 1.52], ["الحرق؟", 1.66, 1]]

# ---- cover frame (before the VO)
add(type="bg", src="1-00b", t0=-OFF, cut=True, zoom=[1.0, 1.02])
add(type="series", text="غلط بنعمله كلنا", t0=-OFF, t1=-0.08, x=540, y=150, inDur=0.01)
add(type="hook", words=[[w[0], -OFF] + w[2:] if w != "/" else w for w in HOOK], t0=-OFF, t1=-0.08)
add(type="sticker", text="بيكمّل حرق جلدك!", color="r", size=84, t0=-OFF, t1=-0.08, x=540, y=700, rot=-4, inDur=0.01)
add(type="top", t0=0)
# hook
add(type="bg", src="1-00b", t0=0, tr="zoom", zoom=[1.04, 1.22], punch=True)
add(type="hook", words=HOOK, t0=0, t1=6.0)
add(type="flash", t0=2.28); shake(2.28, 28)
add(type="sticker", text="بيكمّل حرق جلدك!", color="r", size=86, t0=2.28, t1=6.0, x=540, y=680, rot=-4, slam=True)
add(type="stamp", kind="x", t0=4.62, t1=6.0, x=540, y=930, size=170); shake(4.75, 10, 0.3)
# reaction
add(type="bg", src="1-01b", t0=6.1, tr="whip", dir=1, zoom=[1.12, 1.22], punch=True)
add(type="vig", t0=6.1, t1=7.4); shake(6.98, 14)
# the three remedies
add(type="bg", src="1-02b", t0=7.45, tr="zoom", zoom=[1.04, 1.16], dark=0.7)
for k, (lab, t) in enumerate([("معجون السنان", 8.16), ("الزبدة", 9.06), ("التلج", 9.82)]):
    y = 500 + k * 200
    add(type="sticker", text=lab, size=64, t0=t, t1=12.0, x=620, y=y, rot=[-3, 2, -2][k])
    add(type="stamp", kind="x", t0=10.4 + k * 0.16, t1=12.0, x=300, y=y, size=140); shake(10.58 + k * 0.16, 7, 0.25)
add(type="sticker", text="والتلاتة غلط!", color="r", size=90, t0=11.0, t1=12.0, x=540, y=1190, rot=-3, slam=True); shake(11.0, 20)
# heat trap
add(type="wipe", t0=12.1)
add(type="bg", src="1-00a", t0=12.1, tr="wipe", zoom=[1.06, 1.32], pan=[0, 0, 0, -60])
add(type="glow", t0=13.96, t1=18.3, x=560, y=1000)
add(type="sticker", text="طبقة بتحبس السخونة", color="n", size=62, t0=13.96, t1=18.3, x=540, y=520, rot=-2)
add(type="sticker", text="والحرق بيدخل أعمق", color="r", size=72, t0=17.2, t1=18.3, x=540, y=1230, rot=3, slam=True); shake(17.2, 14)
add(type="source", text="NHS · Cedars-Sinai", t0=12.3, t1=21.3)
# ice
add(type="bg", src="1-02a", t0=18.5, tr="whip", dir=-1, zoom=[1.04, 1.14], dark=0.55, blur=6)
add(type="card", icon="ice", label="التلج بيأذي الجلد", t0=18.6, t1=21.1, x=540, y=800)
add(type="stamp", kind="x", t0=19.38, t1=21.1, x=810, y=520, size=170); shake(19.5, 12, 0.3)
# the right way
add(type="bg", src="1-03a", t0=21.45, tr="zoom", zoom=[1.02, 1.16])
add(type="sticker", text="الصح ✓", color="g", size=96, t0=21.62, t1=25.8, x=540, y=560, rot=-3, slam=True); shake(21.5, 12)
add(type="sticker", text="مية جارية فاترة", color="n", size=64, t0=24.86, t1=25.8, x=540, y=780, rot=2)
add(type="bg", src="1-03b", t0=25.85, tr="whip", dir=1, zoom=[1.08, 1.2], dark=0.6)
add(type="timer", to=20, t0=25.9, c0=26.04, cdur=1.2, t1=29.7, sub="دقيقة كاملة", x=540, y=820)
add(type="sticker", text="مش دقيقة ولا اتنين!", color="r", size=64, t0=27.64, t1=29.7, x=540, y=1260, rot=2); shake(28.9, 12)
add(type="source", text="NHS", t0=22.6, t1=36.2)
# steps
add(type="wipe", t0=29.85)
add(type="bg", src="1-04a", t0=29.85, tr="wipe", zoom=[1.04, 1.14], dark=0.6)
add(type="bg", src="1-04b", t0=33.0, tr="fade", zoom=[1.06, 1.16], dark=0.6)
add(type="list", x=540, y=760, t0=30.5, t1=36.2, items=[
    {"text": "اقلع الخاتم والساعة", "t": 30.6},
    {"text": "متفقعش الفقاعة", "t": 33.14, "x": 1},
    {"text": "غطيه بكيس بلاستيك نضيف", "t": 34.92}])
# when to go to hospital
add(type="bg", src="1-05a", t0=36.3, tr="zoom", zoom=[1.1, 1.2], dark=0.4, blur=10)
add(type="title", html="على المستشفى فورًا لو الحرق:", size=64, t0=36.35, t1=41.2, x=540, y=480)
add(type="chips", x=540, y=840, t0=37.2, t1=41.2, items=[
    {"text": "كبير", "t": 37.34}, {"text": "في الوش", "t": 38.22}, {"text": "لطفل صغير", "t": 38.96}])
add(type="sticker", text="فورًا!", color="r", size=96, t0=40.2, t1=41.2, x=540, y=1240, rot=-4, slam=True); shake(40.2, 18)
# WHO stat
add(type="bg", src="1-01a", t0=41.4, tr="whip", dir=-1, zoom=[1.08, 1.22], dark=0.35, blur=8)
add(type="counter", from_=0, to=180000, t0=42.9, c0=43.14, cdur=1.3, t1=49.2, sub="وفاة كل سنة بسبب الحروق", x=540, y=780); shake(44.45, 12)
add(type="sticker", text="وأغلبها في البيت والشغل", color="r", size=64, t0=47.41, t1=49.2, x=540, y=1200, rot=-2)
add(type="source", text="WHO", t0=44.86, t1=49.2)
# end card
add(type="wipe", t0=49.35)
add(type="bg", src="1-05b", t0=49.35, tr="wipe", zoom=[1.04, 1.14], dark=0.4, blur=3)
add(type="endlogo", t0=49.5, t1=END, x=540, y=680)
add(type="title", html="بيهتم بيك… وبصحة بيتك", size=62, t0=50.48, t1=END, x=540, y=990)
add(type="share", text="شارك مع كل بيت فيه مطبخ", t0=52.62, t1=END, x=540, y=1170)

for e in L:
    if "from_" in e: e["from"] = e.pop("from_")
DUR = round(M(VO_END) + OFF + 1.3, 2)
spec = {"dur": DUR, "off": OFF, "layers": L, "captions": caps, "shakes": SH,
        "icons": {k: ICONS[k] for k in ("ice",)},
        "imgdir": (ROOT / "images").as_uri(), "logo": (ROOT / "logo.jpg").as_uri()}
(ROOT / "html").mkdir(exist_ok=True)
json.dump(spec, open(ROOT / "html/v1.json", "w"), ensure_ascii=False)
print("ok", DUR, len(L), "layers", len(caps), "captions")
