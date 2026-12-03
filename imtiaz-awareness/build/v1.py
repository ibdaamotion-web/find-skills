"""Video 1 spec (burns / toothpaste) -> html/v1.json. Times written in VO time; OFF added for the cover."""
import json, pathlib
from icons import ICONS
ROOT = pathlib.Path(__file__).resolve().parent.parent
OFF = 0.7            # cover hold before the VO starts
VO_END = 54.9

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
    caps.append({"w": [[w, round(s + OFF, 2)] for w, s in W[i:i+n]]}); i += n
assert i == len(W), (i, len(W))
for a, b in zip(caps, caps[1:]):
    last = a["w"][-1][1]; nxt = b["w"][0][1]
    a["end"] = nxt if nxt - last < 1.2 else last + 0.9
caps[-1]["end"] = VO_END + OFF + 0.3

L = []
def add(**k):
    for key in ("t0", "t1", "c0"):
        if key in k and k[key] is not None: k[key] = round(k[key] + OFF, 3)
    for it in k.get("items", []): it["t"] = round(it["t"] + OFF, 3)
    if "shake" in k: k["shake"] = [s + OFF for s in k["shake"]]
    L.append(k)

# ---- cover (before VO)
add(type="bg", src="1-00b", t0=-OFF, t1=0, cut=True, zoom=[1.0, 1.0], z=60)
add(type="series", text="غلط بنعمله كلنا", t0=-OFF, t1=-0.05, x=540, y=140, z=61, inDur=0.01)
add(type="hook", html='معجون السنان<br>على الحرق؟', t0=-OFF, t1=-0.05, z=61, inDur=0.01)
add(type="sticker", text="بيكمّل حرق جلدك!", color="r", size=78, t0=-OFF, t1=-0.05, x=540, y=760, rot=-4, z=61, inDur=0.01)

add(type="top", t0=0)
# 0 – 6.2 hook
add(type="bg", src="1-00b", t0=0, t1=6.2, cut=True, zoom=[1.02, 1.16], punch=True, shake=[2.28])
add(type="hook", html='معجون السنان<br>على الحرق؟', t0=0.05, t1=6.1)
add(type="flash", t0=2.28)
add(type="sticker", text="بيكمّل حرق جلدك!", color="r", size=78, t0=2.28, t1=6.1, x=540, y=640, rot=-4)
add(type="stamp", kind="x", t0=4.62, t1=6.1, x=540, y=880, size=170)
# 6.2 – 7.5 reaction
add(type="bg", src="1-01b", t0=6.2, t1=7.5, cut=True, zoom=[1.1, 1.2], punch=True, shake=[6.98])
add(type="vig", t0=6.2, t1=7.5)
# 7.5 – 12.2 the three remedies
add(type="bg", src="1-02b", t0=7.5, t1=12.2, cut=True, zoom=[1.04, 1.14], dark=0.75)
for k, (lab, t) in enumerate([("معجون السنان", 8.16), ("الزبدة", 9.06), ("التلج", 9.82)]):
    y = 470 + k * 190
    add(type="sticker", text=lab, size=62, t0=t, t1=12.1, x=620, y=y, rot=[-3, 2, -2][k])
    add(type="stamp", kind="x", t0=10.4 + k * 0.15, t1=12.1, x=300, y=y, size=140)
add(type="sticker", text="والتلاتة غلط!", color="r", size=84, t0=11.0, t1=12.1, x=540, y=1150, rot=-3)
# 12.2 – 18.5 heat trap
add(type="bg", src="1-00a", t0=12.2, t1=18.5, cut=True, zoom=[1.05, 1.25], pan=[0, 0, 0, -40])
add(type="vig", t0=13.96, t1=18.5)
add(type="sticker", text="طبقة بتحبس السخونة", color="", size=62, t0=13.96, t1=18.4, x=540, y=520, rot=-2)
add(type="sticker", text="الحرق بيدخل أعمق", color="r", size=70, t0=17.2, t1=18.4, x=540, y=1180, rot=3)
add(type="source", text="NHS · Cedars-Sinai", t0=12.5, t1=21.4)
# 18.5 – 21.5 ice
add(type="bg", src="1-02a", t0=18.5, t1=21.5, cut=True, zoom=[1.04, 1.14], dark=0.6, blur=8)
add(type="card", icon="ice", label="التلج بيأذي الجلد", t0=18.6, t1=21.4, x=540, y=760)
add(type="stamp", kind="x", t0=19.38, t1=21.4, x=800, y=520, size=170)
# 21.5 – 29.9 the right way
add(type="bg", src="1-03a", t0=21.5, t1=25.9, cut=True, zoom=[1.02, 1.14])
add(type="sticker", text="الصح ✓", color="g", size=84, t0=21.5, t1=25.8, x=540, y=540, rot=-3)
add(type="bg", src="1-03b", t0=25.9, t1=29.9, cut=True, zoom=[1.08, 1.18], dark=0.65)
add(type="timer", to=20, t0=25.95, c0=26.04, cdur=1.3, t1=29.8, sub="دقيقة كاملة", x=540, y=800)
add(type="sticker", text="مش دقيقة ولا اتنين!", color="r", size=62, t0=27.64, t1=29.8, x=540, y=1235, rot=2)
add(type="source", text="NHS", t0=22.6, t1=36.2)
# 29.9 – 36.3 steps
add(type="bg", src="1-04a", t0=29.9, t1=33.1, cut=True, zoom=[1.04, 1.14], dark=0.7)
add(type="bg", src="1-04b", t0=33.1, t1=36.3, cut=True, zoom=[1.06, 1.16], dark=0.7)
add(type="list", w=860, x=540, y=720, t0=30.5, t1=36.2, items=[
    {"text": "اقلع الخاتم والساعة", "t": 30.6},
    {"text": "متفقعش الفقاعة", "t": 33.14},
    {"text": "غطيه بكيس بلاستيك نضيف", "t": 34.92}])
# 36.3 – 41.4 when to go to hospital
add(type="solid", style="navy", t0=36.3, t1=41.4)
add(type="title", html="روح المستشفى فورًا لو الحرق:", size=62, t0=36.35, t1=41.3, x=540, y=450)
add(type="chips", x=540, y=800, t0=37.2, t1=41.3, items=[
    {"text": "كبير", "t": 37.34}, {"text": "في الوش", "t": 38.22}, {"text": "لطفل صغير", "t": 38.96}])
add(type="sticker", text="المستشفى فورًا", color="r", size=72, t0=40.2, t1=41.3, x=540, y=1200, rot=-3)
# 41.4 – 49.4 WHO stat
add(type="bg", src="1-05a", t0=41.4, t1=49.4, cut=True, zoom=[1.06, 1.2], dark=0.4, blur=6)
add(type="counter", from_=0, to=180000, t0=42.9, c0=43.14, cdur=1.4, t1=49.3, sub="وفاة كل سنة بسبب الحروق", x=540, y=740)
add(type="sticker", text="وأغلبها في البيت والشغل", color="r", size=62, t0=47.41, t1=49.3, x=540, y=1150, rot=-2)
add(type="source", text="WHO", t0=44.86, t1=49.3)
# 49.4 – end card
add(type="bg", src="1-05b", t0=49.4, t1=VO_END + 1.2, cut=True, zoom=[1.04, 1.12], dark=0.35, blur=4)
add(type="endlogo", t0=49.4, t1=99, x=540, y=680)
add(type="title", html="بيهتم بيك… وبصحة بيتك", size=60, t0=50.48, t1=99, x=540, y=1000)
add(type="share", text="شارك مع كل بيت فيه مطبخ", t0=52.62, t1=99, x=540, y=1170)

for e in L:
    if "from_" in e: e["from"] = e.pop("from_")
DUR = round(VO_END + OFF + 1.2, 2)
spec = {"dur": DUR, "off": OFF, "layers": L, "captions": caps,
        "icons": {k: ICONS[k] for k in ("ice",)},
        "imgdir": (ROOT / "images").as_uri(), "logo": (ROOT / "logo.jpg").as_uri()}
(ROOT / "html").mkdir(exist_ok=True)
json.dump(spec, open(ROOT / "html/v1.json", "w"), ensure_ascii=False)
print("ok", DUR, len(L), "layers", len(caps), "captions")
