"""V15 — eye drops after opening. Theme hud."""
from s4 import S4
S = S4(15, theme="hud"); a = S.add; END = S.END
S.caps()
HOOK = [["القطرة", 0.0, 1], ["اللي", 0.84], ["فاتحها", 0.91], "/", ["من", 1.32], ["شهرين…", 1.4, 1], "/", ["ممكن", 3.12], ["تكون", 3.45], ["بتأذي", 3.69, 1], ["عينك", 4.16]]
a(type="bg", src="15-00b", t0=-0.8, cut=True, zoom=[1.0, 1.02], dark=0.72)
a(type="series", text="غلط بنعمله كلنا", t0=-0.8, t1=-0.08, x=540, y=300, inDur=0.01)
a(type="hook", words=[[w[0], -0.8] + w[2:] if w != "/" else w for w in HOOK], t0=-0.8, t1=-0.08, top=360, size=82, lh=1.42)
a(type="sticker", text="بدل ما تعالجها!", color="r", size=92, t0=-0.8, t1=-0.08, x=540, y=900, rot=-3, inDur=0.01)
a(type="top", t0=0.0)
a(type="bg", src="15-00a", t0=0.0, cut=True, zoom=[1.03, 1.2], punch=True)
a(type="hook", words=HOOK, t0=0.0, t1=5.5, top=260, size=82, lh=1.42)
a(type="sticker", text="بدل ما تعالجها!", color="r", size=96, t0=4.54, t1=5.5, x=540, y=860, rot=-3, slam=True)
a(type="flash", t0=4.54); S.shake(4.54, 24)
# expiry
a(type="bg", src="15-01a", t0=5.59, tr="split", zoom=[1.04, 1.16], dark=0.7)
a(type="sticker", text="تاريخ الصلاحية؟", color="n", size=84, t0=5.59, t1=12.39, x=560, y=480, rot=-2)
a(type="sticker", text="ده وهي مقفولة بس", color="", size=76, t0=7.52, t1=12.39, x=560, y=690, rot=2)
a(type="sticker", text="اتفتحت؟ العدّاد بدأ", color="r", size=78, t0=10.56, t1=12.39, x=560, y=900, rot=-2, slam=True); S.shake(10.56, 12)
# 4 weeks
a(type="bg", src="15-01b", t0=12.48, tr="blinds", zoom=[1.04, 1.14], dark=0.5, blur=5)
a(type="counter", from_=0, to=4, size=220, t0=15.38, c0=15.94, cdur=1.2, t1=20.48, sub="أسابيع بعد الفتح… وترميها", x=540, y=760)
a(type="source", text="NHS", t0=12.86, t1=20.48)
a(type="sticker", text="إلا لو العلبة كاتبة غير كده", color="", size=56, t0=18.42, t1=20.48, x=540, y=1120, rot=-2)
# sharing
a(type="bg", src="15-02a", t0=20.59, tr="split", zoom=[1.04, 1.16], dark=0.65)
a(type="sticker", text="الغلط التاني: نسلّفها", color="n", size=74, t0=20.59, t1=27.99, x=560, y=460, rot=-2)
a(type="sticker", text="«خد قطّر من بتاعتي»", color="", size=72, t0=22.92, t1=27.99, x=560, y=660, rot=2)
a(type="stamp", kind="x", t0=24.2, t1=27.99, x=540, y=900, size=160); S.shake(24.45, 12, 0.3)
a(type="sticker", text="متتشاركش أبدًا", color="r", size=84, t0=25.03, t1=27.99, x=540, y=1100, rot=-2, slam=True)
# right way
a(type="bg", src="15-03a", t0=28.1, tr="split", zoom=[1.04, 1.16], dark=0.6, blur=3)
a(type="sticker", text="الصح ✓", color="g", size=104, t0=28.1, t1=38.07, x=540, y=400, rot=-3, slam=True); S.shake(28.1, 10)
a(type="steps", x=540, y=640, t0=29.1, t1=38.07, items=[{"n": "1", "text": "اكتب تاريخ الفتح على العلبة", "t": 29.1},
  {"n": "2", "text": "اغسل إيدك قبل ما تقطّر", "t": 32.11}, {"n": "3", "text": "طرف القطارة ميلمسش حاجة", "t": 34.02}])
a(type="bg", src="15-05a", t0=38.22, tr="push", zoom=[1.04, 1.14], dark=0.6)
a(type="sticker", text="مش متأكد؟", color="n", size=84, t0=38.22, t1=42.4, x=560, y=520, rot=-2)
a(type="sticker", text="اسأل الصيدلي", color="g", size=90, t0=39.31, t1=42.4, x=560, y=740, rot=2, slam=True); S.shake(39.31, 10)
a(type="bg", src="15-04a", t0=42.52, tr="split", zoom=[1.04, 1.12], dark=0.4, blur=5)
S.outro(5, 42.52, "معمل امتياز…<br>عينك أمانة", 43.84, "في كل بيت قطرة مفتوحة… شاركه", 45.12)
S.save()
