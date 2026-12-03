"""Video 5 — child fever. Theme: hud (live thermometer gauge, heat/cold colour grade, red-flag banners, split + blinds transitions)."""
from common import Spec
S = Spec("v5", theme="hud"); a = S.add; END = S.END
S.words({5: "تنزل…", 7: "يسمّمه.", 13: "وبيتنفّسه…", 18: "بتحذّر", 19: "منه.", 20: "والمية", 21: "الساقعة؟", 24: "يرتعش…",
         26: "بتطلّع", 28: "أكتر.", 30: "البطاطين؟", 33: "جوه", 34: "جسمه.", 35: "الصح،", 40: "البريطانية:", 43: "خفيفة،",
         44: "ومية", 46: "كتير،", 47: "وخافض", 51: "لوزنه.", 55: "عدو…", 60: "محاربة", 61: "العدوى.", 64: "علامات",
         66: "معاها:", 70: "تلات", 71: "شهور،", 73: ["تمانية", "وتلاتين"], 75: "أكتر…", 78: "بيفوق…", 80: "مبيختفيش", 81: None,
         84: "عليه…", 86: "صعوبة", 88: "النفس…", 91: "فورًا.", 92: "معمل", 93: "امتياز…", 95: "بيك.", 101: "وأب."})
S.captions()
HOOK = [["مسح", 0.0], ["الطفل", 0.64], ["بالكحول", 1.0, 1], ["عشان", 1.52], ["السخونة", 1.84], ["تنزل…", 2.26]]
a(type="heat", t0=-0.5, t1=END, keys=[[-0.5, 0.5], [4.0, 0.6], [12.4, 0.6], [12.9, -0.8], [15.6, -0.6], [16.4, 0.8], [20.6, 0.9],
                                        [21.2, 0.2], [29.4, 0.15], [34.3, 0.15], [34.8, 0.75], [46.4, 0.75], [46.9, 0.0]])
# cover
a(type="bg", src="5-00b", t0=-0.5, cut=True, zoom=[1.0, 1.02])
a(type="series", text="غلط بنعمله كلنا", t0=-0.5, t1=-0.08, x=540, y=300, inDur=0.01)
a(type="hook", words=[[w[0], -0.5] + w[2:] if w != "/" else w for w in HOOK], t0=-0.5, t1=-0.08, top=360, size=90)
a(type="sticker", text="ممكن يسمّمه!", color="r", size=90, t0=-0.5, t1=-0.08, x=540, y=760, rot=-3, inDur=0.01)
a(type="top", t0=0)
a(type="thermo", t0=0.3, t1=34.1, x=100, y=1010, scale=0.8, keys=[[0.3, 37.0], [1.84, 39.4], [15.7, 39.4], [16.6, 40.1], [18.7, 40.1],
                                                       [19.9, 40.5], [24.0, 40.5], [29.5, 38.6]])
# hook
a(type="bg", src="5-00a", t0=0, cut=True, zoom=[1.03, 1.2], punch=True)
a(type="hook", words=HOOK, t0=0, t1=4.55, top=260, size=90)
a(type="sticker", text="ممكن يسمّمه!", color="r", size=96, t0=3.62, t1=4.55, x=590, y=760, rot=-3, slam=True)
a(type="flash", t0=3.62); S.shake(3.62, 26)
# alcohol
a(type="bg", src="5-01a", t0=4.68, tr="split", zoom=[1.04, 1.16], dark=0.8)
a(type="sticker", text="الكحول بيتشرب من الجلد", color="", size=64, t0=5.44, t1=11.85, x=590, y=520, rot=-2)
a(type="sticker", text="وبيتنفّسه", color="r", size=80, t0=7.1, t1=11.85, x=590, y=720, rot=2, slam=True); S.shake(7.1, 10)
a(type="source", text="AAP", t0=8.4, t1=11.85)
# cold water
a(type="bg", src="5-01b", t0=12.0, tr="blinds", zoom=[1.04, 1.14], dark=0.75)
a(type="sticker", text="المية الساقعة؟", color="n", size=76, t0=12.64, t1=17.25, x=590, y=500, rot=-2)
a(type="sticker", text="رعشة", color="", size=90, t0=14.24, t1=17.25, x=590, y=700, rot=3); S.shake(14.24, 14, 0.9)
a(type="sticker", text="حرارة أكتر ↑", color="r", size=90, t0=16.18, t1=17.25, x=590, y=900, rot=-2, slam=True); S.shake(16.18, 16)
# blankets
a(type="bg", src="5-02a", t0=17.4, tr="split", zoom=[1.04, 1.16], dark=0.8)
a(type="sticker", text="البطاطين التقيلة", color="", size=76, t0=17.9, strike=19.4, t1=20.65, x=590, y=520, rot=-2)
a(type="sticker", text="بتحبس السخونة جوه", color="r", size=74, t0=18.7, t1=20.65, x=590, y=730, rot=2)
# the right way
a(type="bg", src="5-03a", t0=20.82, tr="blinds", zoom=[1.04, 1.16], dark=0.75)
a(type="sticker", text="الصح ✓", color="g", size=100, t0=20.82, t1=29.45, x=590, y=450, rot=-3, slam=True); S.shake(20.82, 12)
a(type="chips", x=590, y=820, t0=23.9, t1=29.45, items=[{"text": "هدوم خفيفة", "t": 24.02}, {"text": "مية كتير", "t": 25.76},
  {"text": "خافض حرارة بجرعة وزنه", "t": 27.28}])
a(type="source", text="NHS", t0=22.0, t1=29.45)
# fever is not the enemy
a(type="bg", src="5-03b", t0=29.6, tr="split", zoom=[1.04, 1.16], dark=0.75)
a(type="sticker", text="السخونة مش عدو", color="n", size=82, t0=30.78, t1=34.2, x=590, y=560, rot=-2)
a(type="sticker", text="دي الجسم بيحارب العدوى", color="g", size=70, t0=32.14, t1=34.2, x=590, y=770, rot=2)
# red flags
a(type="bg", src="5-04a", t0=34.34, tr="blinds", zoom=[1.04, 1.18], dark=0.55, blur=5)
a(type="vig", t0=34.6, t1=46.4)
a(type="title", html="علامات متستنيش معاها ⚠", size=66, t0=34.8, t1=45.0, x=540, y=380, color="#ffd84a")
a(type="flags", x=540, y=780, t0=36.2, t1=45.0, items=[{"text": "أقل من 3 شهور + 38° أو أكتر", "t": 36.36},
  {"text": "نعسان ومش بيفوق", "t": 40.04}, {"text": "طفح مبيختفيش بالضغط", "t": 41.5}, {"text": "صعوبة في النفس", "t": 43.64}])
a(type="sticker", text="على الدكتور فورًا!", color="r", size=96, t0=45.12, t1=46.45, x=540, y=780, rot=-3, slam=True)
a(type="flash", t0=45.12); S.shake(45.12, 24)
a(type="source", text="NHS · AAP", t0=36.4, t1=46.45)
# end
a(type="bg", src="5-05a", t0=46.58, tr="split", zoom=[1.04, 1.12], dark=0.4, blur=5)
a(type="endlogo", t0=46.6, t1=END, x=540, y=620)
a(type="title", html="معمل امتياز… بيهتم بيك", size=62, t0=47.86, t1=END, x=540, y=930)
a(type="share", text="شاركه مع كل أم وأب", t0=49.08, t1=END, x=540, y=1110)
S.save()
