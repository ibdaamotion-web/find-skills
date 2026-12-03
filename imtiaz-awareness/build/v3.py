"""Video 3 — paracetamol. Theme: lab (pharmacy label, clinical data, card-stack transitions, liver health bar)."""
from common import Spec
S = Spec("v3", theme="lab"); a = S.add; END = S.END
S.words({0: "المسكّن", 4: "بيت…", 10: "الكبد", 13: "أمريكا.", 14: "الباراسيتامول…", 15: "آمن", 16: "جدًا", 18: "يتاخد", 19: "صح.",
         22: "بنقول", 24: "مسكّن", 25: "خفيف،", 28: "براحتنا.", 30: ["معاه", "دوا"], 31: "برد،", 32: "وفوار،", 33: "وأقراص",
         34: "صداع…", 42: "نعرف.", 47: "الأمريكية،", 49: "ورا", 54: "الكبد", 56: "هناك…", 58: ["التسممات", "دي"], 60: "بالغلط.",
         62: "جرعة", 63: "للكبار:", 65: "جرام", 67: "اليوم،", 69: "تمن", 70: "أقراص", 71: "خمسمية", 72: "مللي…", 77: "هدف.",
         82: "بالمعلقة", 84: "مزاجنا.", 85: "اقرا", 90: "علبة،", 93: "مسكّن", 95: "يوم…", 97: "دكتور.", 99: "مبيشتكيش", 100: None,
         101: "بدري…", 102: "بيستحمل،", 105: "يقف.", 107: "امتياز…", 109: "بيك.", 116: "مسكّن", 118: "جيبه."})
S.captions()
HOOK = [["المسكّن", 0.0], ["اللي", 0.94], "/", ["في", 1.10], ["كل", 1.26], ["بيت…", 1.52], "/", ["أشهر", 2.86], ["سبب", 3.24], "/",
        ["لفشل", 3.6, 1], ["الكبد", 3.96, 1]]
# cover
a(type="bg", src="3-00b", t0=-0.5, cut=True, zoom=[1.0, 1.02])
a(type="grid", t0=-0.5, t1=END)
a(type="series", text="غلط بنعمله كلنا", t0=-0.5, t1=-0.08, x=540, y=330, inDur=0.01)
a(type="hook", words=[[w[0], -0.5] + w[2:] if w != "/" else w for w in HOOK], t0=-0.5, t1=-0.08, top=390)
a(type="top", t0=0)
# hook
a(type="bg", src="3-00a", t0=0, cut=True, zoom=[1.02, 1.18], punch=True)
a(type="hook", words=HOOK, t0=0, t1=6.3, top=250)
a(type="health", label="الكبد", keys=[[3.96, 100], [5.4, 12]], t0=3.96, t1=6.3, x=540, y=1060)
a(type="flash", t0=3.96); S.shake(3.96, 22)
a(type="source", text="NIH · ALFSG", t0=4.7, t1=6.3)
# safe when right
a(type="bg", src="3-02a", t0=6.46, tr="stack", zoom=[1.04, 1.14])
a(type="label", title="Paracetamol 500 mg", lines=["آمن جدًا", "لما يتاخد صح"], hl=1, th=7.98, t0=6.6, t1=8.95, x=540, y=760)
# the problem
a(type="bg", src="3-01a", t0=9.1, tr="stack", zoom=[1.04, 1.16])
a(type="sticker", text="المشكلة", color="r", size=96, t0=9.1, t1=12.8, x=540, y=470, rot=-3, slam=True); S.shake(9.1, 12)
a(type="sticker", text="«ده مسكّن خفيف»", color="", size=72, t0=10.38, strike=11.6, t1=12.8, x=540, y=690, rot=2)
# hidden doubles
a(type="bg", src="3-02b", t0=12.98, tr="stack", zoom=[1.06, 1.16], dark=0.45, blur=6)
a(type="boxes", badge="باراسيتامول", tb=16.24, t0=12.9, t1=19.6, x=540, y=720, items=[
    {"text": "مسكّن", "t": 12.98}, {"text": "دوا برد", "t": 13.98}, {"text": "فوار", "t": 14.5}, {"text": "أقراص صداع", "t": 15.28}])
S.shake(16.24, 10)
# NIH numbers
a(type="bg", src="3-03a", t0=19.74, tr="stack", zoom=[1.06, 1.18], dark=0.45, blur=6)
a(type="meter", pct=50, c0=23.6, cdur=0.9, t0=22.9, t1=25.8, sub="تقريبًا من حالات فشل الكبد الحاد", x=540, y=760)
a(type="source", text="NIH · ALFSG", t0=20.2, t1=28.2)
a(type="sticker", text="ونصهم بالغلط!", color="r", size=92, t0=27.28, t1=28.3, x=540, y=760, rot=-3, slam=True); S.shake(27.28, 16)
a(type="sticker", text="ونص التسممات دي", color="n", size=66, t0=25.96, t1=28.3, x=540, y=560, rot=2)
# max dose
a(type="bg", src="3-04a", t0=28.44, tr="stack", zoom=[1.06, 1.16], dark=0.4, blur=7)
a(type="title", html="أقصى جرعة للكبار في اليوم", size=60, t0=28.6, t1=34.0, x=540, y=430)
a(type="pills", sum="= <em>4000</em> مللي", tsum=32.28, t0=29.6, t1=34.0, x=540, y=780,
  items=[{"text": "500", "t": 31.44 + i * 0.1} for i in range(8)])
a(type="sticker", text="أقصى حد… مش هدف", color="r", size=84, t0=33.98, t1=35.0, x=540, y=780, rot=-3, slam=True); S.shake(33.98, 14)
a(type="source", text="NHS", t0=29.0, t1=38.2)
# children
a(type="bg", src="3-05a", t0=35.1, tr="stack", zoom=[1.04, 1.14], dark=0.6)
a(type="sticker", text="الأطفال: بالوزن", color="g", size=84, t0=35.7, t1=38.2, x=540, y=520, rot=-2)
a(type="sticker", text="مش بالمعلقة على مزاجنا", color="", size=64, t0=36.94, strike=37.68, t1=38.2, x=540, y=730, rot=2)
# read the label
a(type="bg", src="3-04b", t0=38.34, tr="stack", zoom=[1.04, 1.14], dark=0.6)
a(type="label", title="اقرا المادة الفعالة", lines=["دوا برد وكحة", "Paracetamol 325 mg", "Pseudoephedrine"], hl=1, th=39.2,
  t0=38.45, t1=40.6, x=540, y=760)
a(type="bg", src="3-05b", t0=40.7, tr="stack", zoom=[1.04, 1.14], dark=0.6)
a(type="sticker", text="مسكّن كل يوم؟", color="n", size=76, t0=41.34, t1=43.85, x=540, y=540, rot=-2)
a(type="sticker", text="اسأل دكتور", color="g", size=96, t0=42.6, t1=43.85, x=540, y=750, rot=2, slam=True); S.shake(42.6, 12)
# liver gives out
a(type="bg", src="3-03b", t0=43.98, tr="stack", zoom=[1.04, 1.2], dark=0.5)
a(type="health", label="الكبد بيستحمل…", keys=[[44.2, 100], [47.1, 22], [47.6, 0]], t0=44.0, t1=49.0, x=540, y=760)
a(type="sticker", text="لحد ما يقف", color="r", size=92, t0=47.36, t1=49.0, x=540, y=1010, rot=-3, slam=True)
a(type="flash", t0=47.6); S.shake(47.6, 28)
# end
a(type="bg", src="3-05b", t0=49.14, tr="stack", zoom=[1.04, 1.12], dark=0.35, blur=5)
a(type="endlogo", t0=49.2, t1=END, x=540, y=640)
a(type="title", html="معمل امتياز… بيهتم بيك", size=62, t0=50.38, t1=END, x=540, y=950)
a(type="share", text="ابعته للي شايل مسكّن في جيبه", t0=51.76, t1=END, x=540, y=1130)
S.save()
