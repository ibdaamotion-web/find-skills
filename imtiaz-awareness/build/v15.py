"""V15 — eye drops after opening. Theme hud."""
from s4 import S4
S = S4(15, theme="hud"); a = S.add; END = S.END
S.caps()
HOOK = [["القطرة", 0.0, 1], ["اللي", 0.8], ["فاتحها", 0.9], "/", ["من", 1.3], ["شهرين…", 1.4, 1], "/", ["ممكن", 3.4], ["تكون", 3.8], ["بتأذي", 4.1, 1], ["عينك", 4.6]]
a(type="bg", src="15-00b", t0=-0.8, cut=True, zoom=[1.0, 1.02], dark=0.72)
a(type="series", text="غلط بنعمله كلنا", t0=-0.8, t1=-0.08, x=540, y=300, inDur=0.01)
a(type="hook", words=[[w[0], -0.8] + w[2:] if w != "/" else w for w in HOOK], t0=-0.8, t1=-0.08, top=360, size=82, lh=1.42)
a(type="sticker", text="بدل ما تعالجها!", color="r", size=92, t0=-0.8, t1=-0.08, x=540, y=900, rot=-3, inDur=0.01)
a(type="top", t0=0)
a(type="bg", src="15-00a", t0=0, cut=True, zoom=[1.03, 1.2], punch=True)
a(type="hook", words=HOOK, t0=0, t1=6.55, top=260, size=82, lh=1.42)
a(type="sticker", text="بدل ما تعالجها!", color="r", size=96, t0=5.1, t1=6.55, x=540, y=860, rot=-3, slam=True)
a(type="flash", t0=5.1); S.shake(5.1, 24)
# expiry
a(type="bg", src="15-01a", t0=6.7, tr="split", zoom=[1.04, 1.16], dark=0.7)
a(type="sticker", text="تاريخ الصلاحية؟", color="n", size=84, t0=6.7, t1=14.25, x=560, y=480, rot=-2)
a(type="sticker", text="ده وهي مقفولة بس", color="", size=76, t0=8.6, t1=14.25, x=560, y=690, rot=2)
a(type="sticker", text="اتفتحت؟ العدّاد بدأ", color="r", size=78, t0=11.8, t1=14.25, x=560, y=900, rot=-2, slam=True); S.shake(11.8, 12)
# 4 weeks
a(type="bg", src="15-01b", t0=14.4, tr="blinds", zoom=[1.04, 1.14], dark=0.5, blur=5)
a(type="counter", from_=0, to=4, size=220, t0=17.4, c0=18.0, cdur=1.2, t1=23.25, sub="أسابيع بعد الفتح… وترميها", x=540, y=760)
a(type="source", text="NHS", t0=14.9, t1=23.25)
a(type="sticker", text="إلا لو العلبة كاتبة غير كده", color="", size=56, t0=21.1, t1=23.25, x=540, y=1120, rot=-2)
# sharing
a(type="bg", src="15-02a", t0=23.4, tr="split", zoom=[1.04, 1.16], dark=0.65)
a(type="sticker", text="الغلط التاني: نسلّفها", color="n", size=74, t0=23.4, t1=31.25, x=560, y=460, rot=-2)
a(type="sticker", text="«خد قطّر من بتاعتي»", color="", size=72, t0=25.8, t1=31.25, x=560, y=660, rot=2)
a(type="stamp", kind="x", t0=27.5, t1=31.25, x=540, y=900, size=160); S.shake(27.65, 12, 0.3)
a(type="sticker", text="متتشاركش أبدًا", color="r", size=84, t0=28.0, t1=31.25, x=540, y=1100, rot=-2, slam=True)
# right way
a(type="bg", src="15-03a", t0=31.4, tr="split", zoom=[1.04, 1.16], dark=0.6, blur=3)
a(type="sticker", text="الصح ✓", color="g", size=104, t0=31.4, t1=42.75, x=540, y=400, rot=-3, slam=True); S.shake(31.4, 10)
a(type="steps", x=540, y=640, t0=32.5, t1=42.75, items=[{"n": "1", "text": "اكتب تاريخ الفتح على العلبة", "t": 32.5},
  {"n": "2", "text": "اغسل إيدك قبل ما تقطّر", "t": 36.3}, {"n": "3", "text": "طرف القطارة ميلمسش حاجة", "t": 38.3}])
a(type="bg", src="15-05a", t0=42.9, tr="push", zoom=[1.04, 1.14], dark=0.6)
a(type="sticker", text="مش متأكد؟", color="n", size=84, t0=42.9, t1=47.35, x=560, y=520, rot=-2)
a(type="sticker", text="اسأل الصيدلي", color="g", size=90, t0=44.1, t1=47.35, x=560, y=740, rot=2, slam=True); S.shake(44.1, 10)
a(type="bg", src="15-04a", t0=47.5, tr="split", zoom=[1.04, 1.12], dark=0.4, blur=5)
a(type="endlogo", t0=47.5, t1=END, x=540, y=620)
a(type="title", html="معمل امتياز…<br>عينك أمانة", size=66, t0=48.6, t1=END, x=540, y=930)
a(type="share", text="في كل بيت قطرة مفتوحة… شاركه", t0=50.0, t1=END, x=540, y=1130)
S.contact(47.5)
S.save()
