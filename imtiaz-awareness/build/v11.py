"""V11 — poison: don't make him vomit. Theme hud."""
from s4 import S4
S = S4(11, theme="hud"); a = S.add; END = S.END; t = S.at
S.caps()
HOOK = [["ابنك", 0.0], ["شرب", 0.74], ["كلور", 1.02, 1], "/", ["أول", 2.3], ["حاجة:", 2.92], ["خلّيه", 4.06, 1], ["يرجّع؟", 4.5, 1]]
# cover
a(type="bg", src="11-p01", t0=-0.8, cut=True, zoom=[1.0, 1.02], dark=0.72)
a(type="series", text="غلط بنعمله كلنا", t0=-0.8, t1=-0.08, x=540, y=300, inDur=0.01)
a(type="hook", words=[[w[0], -0.8] + w[2:] if w != "/" else w for w in HOOK], t0=-0.8, t1=-0.08, top=360, size=92, lh=1.42)
a(type="sticker", text="استنى!", color="r", size=110, t0=-0.8, t1=-0.08, x=540, y=800, rot=-3, inDur=0.01)
a(type="top", t0=0)
# hook
a(type="hook", words=HOOK, t0=0, t1=6.6, top=260, size=92, lh=1.42)
a(type="sticker", text="استنى!", color="r", size=120, t0=5.22, t1=6.6, x=560, y=820, rot=-3, slam=True)
a(type="flash", t0=5.22); S.shake(5.22, 26)
# why
a(type="sticker", text="حرقت زوره وهي نازلة", color="", size=66, t0=7.28, t1=10.95, x=560, y=520, rot=-2)
a(type="sticker", text="وهتحرقه تاني وهي طالعة", color="r", size=70, t0=9.36, t1=10.95, x=560, y=730, rot=2, slam=True); S.shake(9.36, 12)
a(type="sticker", text="ممكن يتشرّق", color="n", size=84, t0=12.28, t1=14.9, x=560, y=560, rot=-2)
a(type="sticker", text="ونَفَسه يقف", color="r", size=96, t0=13.38, t1=14.9, x=560, y=780, rot=3, slam=True); S.shake(13.38, 18)
# NHS says
a(type="source", text="NHS", t0=16.0, t1=22.3)
a(type="title", html="الخدمة الصحية البريطانية بتقول:", size=56, t0=15.98, t1=22.3, x=540, y=420, color="#ffd84a")
a(type="list", x=540, y=760, t0=18.6, t1=22.3, items=[{"text": "متخليهوش يرجّع", "t": 18.74, "x": 1}, {"text": "متدخّلش إيدك في بُقه", "t": 20.38, "x": 1}])
# what to do
a(type="sticker", text="طب نعمل إيه؟", color="n", size=100, t0=22.42, t1=24.15, x=540, y=640, rot=-3, slam=True); S.shake(22.42, 12)
a(type="sticker", text="الصح ✓", color="g", size=104, t0=24.26, t1=28.5, x=560, y=420, rot=-3, slam=True); S.shake(24.26, 10)
a(type="chips", x=560, y=800, t0=24.7, t1=28.5, items=[{"text": "اهدى", "t": 24.26}, {"text": "بعّده عن المادة", "t": 24.8}, {"text": "خلّيه يتفّ اللي في بُقه", "t": 27.8}])
# call
a(type="dial", x=540, y=760, t0=28.64, t1=32.7, sub="الإسعاف · أو أقرب طوارئ", items=[{"d": "1", "t": 29.78}, {"d": "2", "t": 30.1}, {"d": "3", "t": 30.36}])
a(type="sticker", text="خد العلبة معاك", color="", size=80, t0=33.32, t1=38.45, x=560, y=520, rot=-2)
a(type="sticker", text="بلع إيه؟ وقد إيه؟", color="r", size=78, t0=36.08, t1=38.45, x=560, y=740, rot=2)
# unconscious
a(type="steps", x=540, y=640, t0=38.58, t1=42.15, items=[{"n": "!", "text": "لو فقد الوعي", "t": 38.58}, {"n": "1", "text": "نيّمه على جنبه", "t": 39.92}, {"n": "2", "text": "وراسه لتحت", "t": 41.2}])
# prevention
a(type="vig", t0=42.3, t1=50.0)
a(type="title", html="والأهم ⚠", size=72, t0=42.28, t1=50.0, x=540, y=380, color="#ffd84a")
a(type="flags", x=540, y=740, t0=43.0, t1=50.0, items=[{"text": "الكلور", "t": 43.12}, {"text": "المطهرات", "t": 44.24}, {"text": "الأدوية", "t": 45.2}])
a(type="sticker", text="فوق وبعيد عن إيد الأطفال", color="r", size=66, t0=46.18, t1=50.0, x=540, y=1130, rot=-2, slam=True); S.shake(46.18, 14)
a(type="source", text="NHS", t0=43.2, t1=50.0)
# end
S.panels(11, [(0, 1), (2.3, 2), (5.22, 3), (6.72, 4), (11.06, 5), (15.0, 6), (22.42, 7), (26.42, 8), (28.64, 9), (32.8, 10), (38.58, 11), (42.28, 12)], end_k=12, end_t=50.16)
S.outro(1, 50.16, "معمل امتياز…<br>عشان بيتك يفضل في أمان", 51.62, "شاركه… يمكن تنقذ طفل", 53.9)
S.save()
