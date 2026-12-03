"""Video 7 — washing raw chicken. Theme: uv (UV germ-cam: dark violet grade, neon-green germ particles spreading, flicker + vertical push)."""
from common import Spec
S = Spec("v7", theme="uv"); a = S.add; END = S.END
S.words({2: "بتغسليها", 6: "تنضف…", 7: "بترشّ", 8: "ميكروباتها", 11: "كله.", 12: "الرشّة", 15: "شايفاها", 17: "للحوض،",
         18: "والرخامة،", 21: "جنبك.", 28: "مطابخ", 29: "حقيقية:", 35: "الفراخ…", 39: "ميكروب", 40: "بعدها.", 43: "نفسها:",
         44: "الغسيل،", 46: "بالخل", 48: "الليمون", 50: "المية", 51: "والملح…", 52: "مبيموّتش", 53: None, 54: "الميكروب.",
         56: "بيموّته", 57: "الطبخ.", 58: "الصح،", 60: "مراكز", 64: "الأمريكية:", 65: "متغسليش", 66: None, 68: "النيئة.",
         69: "خلّي", 70: ["لها", "لوح"], 73: "بعيد", 76: "والسلطة.", 77: "اغسلي", 79: "بالمية", 80: "والصابون", 83: "تلمسيها.",
         84: "واطبخيها", 87: "تستوي", 89: "جوه،", 90: ["أربعة", "وسبعين"], 91: "درجة.", 95: "حلوة…", 97: "إسهال،", 101: "حنفية.",
         103: "امتياز…", 106: "وبصحة", 107: "بيتك.", 113: "بيطبخ."})
S.captions()
HOOK = [["الفراخ", 0.0], ["اللي", 0.72], "/", ["بتغسليها", 0.82], "/", ["تحت", 1.42], ["الحنفية…", 1.64]]
# cover (UV look already on)
a(type="bg", src="7-00a", t0=-0.5, cut=True, zoom=[1.0, 1.02])
a(type="uvt", t0=-0.5, t1=-0.08)
a(type="germs", t0=-0.5, t1=-0.08, origins=[[600, 1150, -2.0, 120, 520]])
a(type="series", text="غلط بنعمله كلنا", t0=-0.5, t1=-0.08, x=540, y=300, inDur=0.01)
a(type="hook", words=[["أنضف", -0.5], ["حاجة", -0.5], "/", ["بتعمليها…", -0.5], "/", ["أوسخ", -0.5, 1], ["حاجة!", -0.5, 1]], t0=-0.5, t1=-0.08, top=360)
a(type="top", t0=0)
# hook (normal light)
a(type="bg", src="7-00a", t0=0, cut=True, zoom=[1.03, 1.22], punch=True)
a(type="hook", words=HOOK, t0=0, t1=3.3, top=280)
a(type="sfx", name="water", d=3.4, gain=0.2, t0=0.0, t1=3.3)
# UV on
a(type="flick", t0=3.3)
a(type="uvt", t0=3.36, t1=11.0); a(type="uvhud", t0=3.36, t1=11.0)
a(type="germs", t0=3.36, t1=6.2, origins=[[600, 1120, 3.44, 140, 600]])
a(type="sticker", text="بترشّ ميكروباتها", color="r", size=80, t0=3.44, t1=6.2, x=540, y=480, rot=-3, slam=True); S.shake(3.44, 16)
a(type="sticker", text="على المطبخ كله", color="", size=70, t0=4.72, t1=6.2, x=540, y=680, rot=2)
# spreading: sink -> counter -> food
a(type="bg", src="7-02a", t0=6.32, tr="vpush", zoom=[1.04, 1.14])
a(type="germs", t0=6.32, t1=9.6, origins=[[620, 900, 7.66, 90, 380], [420, 1250, 8.92, 80, 360]])
a(type="sticker", text="الحوض", color="", size=64, t0=8.3, t1=9.6, x=760, y=560, rot=-3)
a(type="sticker", text="الرخامة", color="", size=64, t0=8.92, t1=9.6, x=330, y=760, rot=3)
a(type="bg", src="7-01a", t0=9.72, tr="vpush", zoom=[1.04, 1.14])
a(type="germs", t0=9.72, t1=10.9, origins=[[700, 1000, 9.8, 120, 420]])
a(type="sticker", text="والأكل اللي جنبك!", color="r", size=74, t0=9.72, t1=10.95, x=540, y=520, rot=-2, slam=True)
# USDA 6/10
a(type="flick", t0=11.1)
a(type="bg", src="7-02b", t0=11.22, tr="cut", cut=True, zoom=[1.04, 1.14], dark=0.4, blur=7)
a(type="source", text="USDA 2019", t0=11.6, t1=20.7)
a(type="title", html="تجربة في مطابخ حقيقية", size=66, t0=13.12, t1=20.7, x=540, y=420)
a(type="sinks", x=540, y=860, t0=14.0, t1=20.7, big="6 من 10", tbig=16.72, sub="الحوض فيه ميكروب بعد الغسيل",
  items=[{"t": 15.68 + i * 0.18} for i in range(6)])
# vinegar / lemon / salt
a(type="bg", src="7-03a", t0=20.9, tr="vpush", zoom=[1.04, 1.16], dark=0.8)
a(type="sticker", text="حتى بالخل", color="", size=72, t0=24.22, strike=26.66, t1=28.1, x=540, y=480, rot=-3)
a(type="sticker", text="أو الليمون", color="", size=72, t0=24.84, strike=26.76, t1=28.1, x=540, y=660, rot=2)
a(type="sticker", text="أو المية والملح", color="", size=72, t0=25.36, strike=26.86, t1=28.1, x=540, y=840, rot=-2)
a(type="sticker", text="مبيموّتش الميكروب", color="r", size=72, t0=27.04, t1=28.1, x=540, y=1030, rot=2, slam=True)
a(type="bg", src="7-06a", t0=28.22, tr="vpush", zoom=[1.04, 1.16], dark=0.8)
a(type="sticker", text="اللي بيموّته: الطبخ", color="g", size=86, t0=29.38, t1=30.7, x=540, y=560, rot=-3, slam=True); S.shake(29.38, 12)
# the right way
a(type="bg", src="7-04a", t0=30.82, tr="vpush", zoom=[1.04, 1.16], dark=0.6)
a(type="sticker", text="الصح", color="g", size=96, t0=30.82, t1=40.9, x=540, y=430, rot=-3, slam=True)
a(type="source", text="CDC", t0=31.62, t1=48.7)
a(type="list", x=540, y=700, t0=34.5, t1=40.9, items=[{"text": "متغسليش الفراخ النيئة", "t": 34.62, "x": 1},
  {"text": "لوح تقطيع لوحدها", "t": 36.66}, {"text": "بعيد عن الخضار والسلطة", "t": 38.48}])
a(type="bg", src="7-05a", t0=41.22, tr="vpush", zoom=[1.04, 1.16], dark=0.7)
a(type="sticker", text="اغسلي إيدك", color="n", size=82, t0=41.22, t1=44.5, x=540, y=520, rot=-2)
a(type="sticker", text="بالمية والصابون", color="g", size=82, t0=41.96, t1=44.5, x=540, y=720, rot=2)
a(type="bg", src="7-06b", t0=44.68, tr="vpush", zoom=[1.04, 1.16], dark=0.55, blur=4)
a(type="gauge", from_=0, to=74, x=540, y=760, t0=44.9, c0=45.5, cdur=1.4, t1=48.7, sub="لحد ما تستوي من جوه")
# stakes
a(type="bg", src="7-07a", t0=48.88, tr="vpush", zoom=[1.04, 1.14], dark=0.7)
a(type="sticker", text="أكلة حلوة", color="g", size=80, t0=49.54, t1=53.8, x=540, y=480, rot=-2)
a(type="sticker", text="ولا أسبوع إسهال؟", color="r", size=80, t0=50.62, t1=53.8, x=540, y=670, rot=2, slam=True)
a(type="sticker", text="الفرق ممكن يكون حنفية", color="n", size=68, t0=52.28, t1=53.8, x=540, y=860, rot=-2)
# end
a(type="bg", src="7-07b", t0=53.96, tr="vpush", zoom=[1.04, 1.12], dark=0.4, blur=5)
a(type="endlogo", t0=54.0, t1=END, x=540, y=620)
a(type="title", html="معمل امتياز…<br>بيهتم بيكي وبصحة بيتك", size=60, t0=55.22, t1=END, x=540, y=930)
a(type="share", text="شاركه مع كل اللي بيطبخ", t0=57.88, t1=END, x=540, y=1110)
S.save()
