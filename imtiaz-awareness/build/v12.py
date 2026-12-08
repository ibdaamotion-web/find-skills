"""V12 — choking: no blind finger sweep. Theme neuro."""
from s4 import S4
S = S4(12, theme="neuro"); a = S.add; END = S.END
S.caps()
HOOK = [["صباعك", 0.0, 1], ["في", 1.44], ["بُق", 1.5], ["ابنك…", 1.7], "/", ["ممكن", 4.1], ["يزقّه", 4.36, 1], ["لجوه", 4.81, 1], ["أكتر", 5.0]]
a(type="bg", src="12-00b", t0=-0.8, cut=True, zoom=[1.0, 1.02], dark=0.72)
a(type="series", text="غلط بنعمله كلنا", t0=-0.8, t1=-0.08, x=540, y=300, inDur=0.01)
a(type="hook", words=[[w[0], -0.8] + w[2:] if w != "/" else w for w in HOOK], t0=-0.8, t1=-0.08, top=360, size=92, lh=1.42)
a(type="sticker", text="بيقفل النفس أكتر!", color="r", size=90, t0=-0.8, t1=-0.08, x=540, y=800, rot=-3, inDur=0.01)
a(type="top", t0=0)
a(type="bg", src="12-00a", t0=0, cut=True, zoom=[1.03, 1.2], punch=True)
a(type="hook", words=HOOK, t0=0, t1=5.95, top=260, size=92, lh=1.42)
a(type="stamp", kind="x", t0=4.36, t1=5.95, x=540, y=900, size=170); S.shake(4.5, 22)
# name of the move
a(type="bg", src="12-01a", t0=6.08, tr="split", zoom=[1.04, 1.16], dark=0.7)
a(type="sticker", text="اسمها: الكنس الأعمى", color="n", size=78, t0=8.28, t1=14.4, x=560, y=520, rot=-2, slam=True); S.shake(8.28, 12)
a(type="sticker", text="بيحذّروا منها", color="r", size=86, t0=12.9, t1=14.4, x=560, y=740, rot=2)
a(type="source", text="NHS · الصليب الأحمر", t0=10.3, t1=14.4)
# why
a(type="bg", src="12-01b", t0=14.54, tr="blinds", zoom=[1.04, 1.14], dark=0.65)
a(type="list", x=540, y=720, t0=14.54, t1=22.3, items=[{"text": "مش شايف الحاجة", "t": 14.54, "x": 1},
  {"text": "بتدفعها لمجرى النفس", "t": 16.14, "x": 1}, {"text": "بتجرح الزور فيورم", "t": 18.28, "x": 1}])
a(type="sticker", text="ويقفل أكتر!", color="r", size=92, t0=20.94, t1=22.3, x=540, y=1060, rot=-3, slam=True); S.shake(20.94, 16)
# right way
a(type="bg", src="12-02a", t0=22.44, tr="split", zoom=[1.04, 1.16], dark=0.65)
a(type="sticker", text="الصح ✓", color="g", size=104, t0=22.44, t1=27.95, x=560, y=430, rot=-3, slam=True); S.shake(22.44, 10)
a(type="sticker", text="بيكح؟ سيبه يكح", color="", size=80, t0=23.46, t1=27.95, x=560, y=650, rot=2)
a(type="sticker", text="الكحة أقوى من أي صباع", color="g", size=66, t0=25.78, t1=27.95, x=560, y=850, rot=-2)
# back blows
a(type="bg", src="12-03a", t0=28.06, tr="push", zoom=[1.04, 1.14], dark=0.6, blur=3)
a(type="title", html="مش قادر يكح ولا يتكلم؟", size=62, t0=28.06, t1=35.4, x=540, y=400, color="#ffd84a")
a(type="steps", x=540, y=640, t0=30.24, t1=35.4, items=[{"n": "1", "text": "وطّيه لقدّام", "t": 30.24},
  {"n": "2", "text": "اضرب بين لوحين كتفه", "t": 31.38}, {"n": "5", "text": "لحد خمس ضربات", "t": 33.74}])
# thrusts
a(type="bg", src="12-03b", t0=35.52, tr="blinds", zoom=[1.04, 1.14], dark=0.6, blur=3)
a(type="title", html="لسه؟", size=90, t0=35.52, t1=43.9, x=540, y=400, color="#ff4a3d")
a(type="steps", x=540, y=640, t0=36.68, t1=43.9, items=[{"n": "1", "text": "اقف وراه", "t": 36.68},
  {"n": "2", "text": "قبضتك فوق السُرّة", "t": 37.7}, {"n": "3", "text": "اسحب لجوه ولفوق", "t": 40.04}, {"n": "5", "text": "لحد خمس مرات", "t": 42.2}])
# only if visible
a(type="bg", src="12-02b", t0=44.04, tr="split", zoom=[1.04, 1.14], dark=0.65)
a(type="sticker", text="ظهرت قدامك؟", color="n", size=84, t0=44.74, t1=48.0, x=560, y=540, rot=-2)
a(type="sticker", text="ساعتها بس طلّعها", color="g", size=80, t0=46.08, t1=48.0, x=560, y=760, rot=2)
a(type="bg", src="12-04b", t0=48.14, tr="push", zoom=[1.04, 1.14], dark=0.55, blur=4)
a(type="dial", x=540, y=720, t0=48.14, t1=54.15, sub="وكمّل لحد ما يوصلوا", items=[{"d": "1", "t": 50.0}, {"d": "2", "t": 50.3}, {"d": "3", "t": 50.6}])
# infant
a(type="bg", src="12-04a", t0=54.3, tr="split", zoom=[1.04, 1.14], dark=0.55, blur=3)
a(type="vig", t0=54.3, t1=61.4)
a(type="title", html="رضيع تحت سنة ⚠", size=70, t0=54.3, t1=61.4, x=540, y=380, color="#ffd84a")
a(type="flags", x=540, y=740, t0=55.6, t1=61.4, items=[{"text": "على وشه على دراعك", "t": 55.66}, {"text": "راسه لتحت", "t": 57.14}, {"text": "اضرب على ضهره", "t": 57.8}])
a(type="sticker", text="متضغطش على بطنه أبدًا", color="r", size=70, t0=59.32, t1=61.4, x=540, y=1130, rot=-2, slam=True); S.shake(59.32, 16)
# end
a(type="bg", src="12-05a", t0=61.52, tr="split", zoom=[1.04, 1.12], dark=0.4, blur=5)
a(type="endlogo", t0=61.52, t1=END, x=540, y=620)
a(type="title", html="معمل امتياز…<br>معاك في كل نَفَس", size=62, t0=63.3, t1=END, x=540, y=930)
a(type="share", text="احفظ الفيديو… الثواني دي بتفرق", t0=65.11, t1=END, x=540, y=1130)
S.contact(61.52)
S.save()
