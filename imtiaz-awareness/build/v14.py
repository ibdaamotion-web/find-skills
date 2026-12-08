"""V14 — reheated rice. Theme neuro."""
from s4 import S4
S = S4(14, theme="neuro"); a = S.add; END = S.END
S.caps()
HOOK = [["الرز", 0.0, 1], ["اللي", 0.6], ["فاضل", 0.7], "/", ["من", 1.0], ["امبارح…", 1.1], "/", ["ممكن", 3.4], ["يكون", 3.8], ["فيه", 4.3], ["سم", 4.6, 1]]
a(type="bg", src="14-00b", t0=-0.8, cut=True, zoom=[1.0, 1.02], dark=0.72)
a(type="series", text="غلط بنعمله كلنا", t0=-0.8, t1=-0.08, x=540, y=300, inDur=0.01)
a(type="hook", words=[[w[0], -0.8] + w[2:] if w != "/" else w for w in HOOK], t0=-0.8, t1=-0.08, top=360, size=82, lh=1.42)
a(type="sticker", text="والتسخين مبيشيلوش!", color="r", size=84, t0=-0.8, t1=-0.08, x=540, y=900, rot=-3, inDur=0.01)
a(type="top", t0=0)
a(type="bg", src="14-00a", t0=0, cut=True, zoom=[1.03, 1.2], punch=True)
a(type="hook", words=HOOK, t0=0, t1=7.45, top=260, size=82, lh=1.42)
a(type="sticker", text="والتسخين مبيشيلوش!", color="r", size=74, t0=5.3, t1=7.45, x=540, y=860, rot=-3, slam=True)
a(type="flash", t0=5.3); S.shake(5.3, 24)
# germ
a(type="bg", src="14-01a", t0=7.6, tr="split", zoom=[1.04, 1.16], dark=0.7)
a(type="sticker", text="باسيلس سيريوس", color="r", size=86, t0=10.9, t1=15.35, x=560, y=520, rot=-2, slam=True); S.shake(10.9, 12)
a(type="sticker", text="بذوره بتعيش بعد الطبخ", color="", size=70, t0=12.3, t1=15.35, x=560, y=740, rot=2)
# left out
a(type="bg", src="14-02a", t0=15.5, tr="blinds", zoom=[1.04, 1.14], dark=0.65)
a(type="sticker", text="اتساب برّه؟", color="n", size=84, t0=16.7, t1=21.35, x=560, y=460, rot=-2)
a(type="chips", x=560, y=820, t0=18.3, t1=21.35, items=[{"text": "بتصحى", "t": 18.7}, {"text": "بتتكاثر", "t": 19.3}, {"text": "بتطلّع سموم", "t": 20.2}])
a(type="bg", src="14-01b", t0=21.5, tr="split", zoom=[1.04, 1.14], dark=0.65)
a(type="mythfact", myth="التسخين بيموّت السم", fact="السموم مبتروحش بالتسخين", t0=21.5, tf=22.5, t1=26.25, x=540, y=700)
a(type="sticker", text="ترجيع وإسهال", color="r", size=84, t0=23.9, t1=26.25, x=540, y=1060, rot=-2, slam=True); S.shake(23.9, 12)
a(type="bg", src="14-02b", t0=26.4, tr="blinds", zoom=[1.04, 1.14], dark=0.6)
a(type="sticker", text="المشكلة مش في التسخين", color="", size=70, t0=26.8, t1=31.15, x=560, y=520, rot=-2, strike=27.4)
a(type="sticker", text="المشكلة: اتساب إزاي قبله", color="r", size=70, t0=28.2, t1=31.15, x=560, y=740, rot=2, slam=True); S.shake(28.2, 10)
# right way
a(type="bg", src="14-03a", t0=31.3, tr="split", zoom=[1.04, 1.16], dark=0.6, blur=3)
a(type="sticker", text="الصح ✓", color="g", size=104, t0=31.3, t1=34.25, x=560, y=520, rot=-3, slam=True); S.shake(31.3, 10)
a(type="source", text="NHS", t0=32.6, t1=48.9)
a(type="bg", src="14-04a", t0=34.4, tr="push", zoom=[1.04, 1.14], dark=0.6, blur=3)
a(type="timer", to=60, t0=34.4, c0=35.5, cdur=1.2, t1=38.25, sub="دقيقة… برّده وحطّه في التلاجة", x=540, y=760)
a(type="bg", src="14-04b", t0=38.4, tr="blinds", zoom=[1.04, 1.14], dark=0.6, blur=3)
a(type="steps", x=540, y=640, t0=38.4, t1=48.9, items=[{"n": "1", "text": "متسيبهوش في التلاجة أكتر من يوم", "t": 38.4},
  {"n": "2", "text": "سخّنه لحد ما البخار يطلع", "t": 40.5}, {"n": "3", "text": "سخّنه مرة واحدة بس", "t": 44.6}, {"n": "✕", "text": "الباقي يترمي", "t": 46.9}])
a(type="bg", src="14-05a", t0=49.8, tr="split", zoom=[1.04, 1.12], dark=0.4, blur=5)
a(type="endlogo", t0=49.8, t1=END, x=540, y=620)
a(type="title", html="معمل امتياز…<br>بيهتم بيك وبأكل بيتك", size=62, t0=51.1, t1=END, x=540, y=930)
a(type="share", text="شاركه مع اللي بيطبخ في بيتك", t0=53.1, t1=END, x=540, y=1130)
S.contact(49.8)
S.save()
