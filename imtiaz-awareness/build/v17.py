"""V17 — mixing bleach. Theme hud."""
from s4 import S4
S = S4(17, theme="hud"); a = S.add; END = S.END
S.caps()
HOOK = [["الكلور", 0.0, 1], ["على", 0.8], ["منظف", 0.9], ["تاني…", 1.4, 1], "/", ["«عشان", 2.1], ["ينضّف", 2.5], ["أقوى»", 2.9]]
a(type="bg", src="17-p02", t0=-0.8, cut=True, zoom=[1.0, 1.02], dark=0.72)
a(type="series", text="غلط بنعمله كلنا", t0=-0.8, t1=-0.08, x=540, y=300, inDur=0.01)
a(type="hook", words=[[w[0], -0.8] + w[2:] if w != "/" else w for w in HOOK], t0=-0.8, t1=-0.08, top=360, size=82, lh=1.42)
a(type="sticker", text="بتطلّع غاز سام!", color="r", size=96, t0=-0.8, t1=-0.08, x=540, y=800, rot=-3, inDur=0.01)
a(type="top", t0=0)
a(type="hook", words=HOOK, t0=0, t1=3.75, top=260, size=82, lh=1.42)
a(type="sticker", text="مش بتنضّف أكتر", color="", size=80, t0=4.8, t1=9.75, x=560, y=480, rot=-2, strike=5.7)
a(type="sticker", text="بتطلّع غاز سام!", color="r", size=96, t0=6.7, t1=9.75, x=560, y=700, rot=2, slam=True)
a(type="flash", t0=6.7); S.shake(6.7, 24)
# ATSDR
a(type="source", text="ATSDR · NLM", t0=10.3, t1=27.65)
a(type="title", html="الكلور + النشادر", size=80, t0=12.5, t1=17.05, x=540, y=520, color="#ffd84a")
a(type="sticker", text="= غاز الكلورامين", color="r", size=86, t0=13.9, t1=17.05, x=540, y=760, rot=-2, slam=True); S.shake(13.9, 14)
a(type="title", html="الكلور + منظف فيه حمض", size=70, t0=17.2, t1=23.05, x=540, y=520, color="#ffd84a")
a(type="sticker", text="زي بعض منظفات التواليت", color="", size=60, t0=19.3, t1=23.05, x=540, y=700, rot=2)
a(type="sticker", text="= غاز الكلور نفسه", color="r", size=84, t0=21.1, t1=23.05, x=540, y=900, rot=-2, slam=True); S.shake(21.1, 14)
a(type="sticker", text="ممكن تكون قاتلة", color="r", size=96, t0=26.3, t1=27.65, x=540, y=760, rot=-3, slam=True)
a(type="flash", t0=26.3); S.shake(26.3, 22)
# signs
a(type="vig", t0=27.8, t1=32.75)
a(type="title", html="أول علامة ⚠", size=72, t0=27.8, t1=32.75, x=540, y=400, color="#ffd84a")
a(type="flags", x=540, y=740, t0=29.0, t1=32.75, items=[{"text": "كحة", "t": 29.3}, {"text": "حرقان في العين والزور", "t": 29.9}, {"text": "ضيق في النفس", "t": 31.5}])
# right way
a(type="sticker", text="الصح ✓", color="g", size=104, t0=32.9, t1=44.85, x=540, y=400, rot=-3, slam=True); S.shake(32.9, 10)
a(type="source", text="CDC", t0=33.7, t1=44.85)
a(type="list", x=540, y=760, t0=36.0, t1=44.85, items=[{"text": "متخلطش الكلور بأي منظف", "t": 36.2, "x": 1},
  {"text": "كل منظف لوحده", "t": 40.1}, {"text": "افتح الشباك والباب", "t": 42.6}])
a(type="title", html="ريحة نفاذة وبدأت تكح؟", size=62, t0=45.0, t1=52.85, x=540, y=400, color="#ffd84a")
a(type="steps", x=540, y=640, t0=47.2, t1=52.85, items=[{"n": "1", "text": "اطلع برّه فورًا", "t": 47.2},
  {"n": "2", "text": "اتنفس هوا نضيف", "t": 48.8}, {"n": "3", "text": "التعب مكمّل؟ الطوارئ", "t": 50.1}])
S.panels(17, [(0, 1), (3.98, 2), (12.5, 3), (17.28, 4), (23.22, 2), (27.84, 5), (31.54, 6), (32.92, 12), (36.22, 3), (40.12, 7), (42.68, 8), (45.02, 5), (47.28, 9), (50.16, 10)], end_k=11, end_t=53.0)
S.outro(7, 53.0, "إحنا معمل كيميا…<br>والكيميا مش لعبة", 54.2, "شاركه مع كل اللي بينضّف البيت", 57.6)
S.save()
