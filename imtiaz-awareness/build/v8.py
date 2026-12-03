"""Video 8 — cotton buds. Theme: anat (light paper anatomical ear section: wax conveyor, swab pushing wax, safety ruler; dive + shift transitions)."""
from common import Spec
S = Spec("v8", theme="anat"); a = S.add; END = S.END
S.words({2: "بتنضّف", 6: "يوم…", 7: "بتزقّ", 8: "الشمع", 9: "لجوه", 12: "تطلّعه.", 13: "الشمع", 16: "وساخة…", 19: "ودنك،",
         21: "بتنضّف", 22: "نفسها،", 23: "والشمع", 24: "بيطلع", 25: "لوحده.", 28: "لأمراض", 31: "بتقول:", 32: "متدخلش", 33: None,
         36: "ودنك.", 39: "بتكبس", 40: "الشمع", 41: "جوه", 42: "القناة…", 46: "الدبوس،", 47: "والمفتاح،", 48: "والخلّة…",
         51: "القناة،", 54: "الطبلة.", 56: "أعمل", 58: "نضّف", 61: "برّه", 62: "بس،", 63: "بطرف", 64: "الفوطة،", 66: "الحمّام.",
         69: "بانسداد،", 70: None, 73: "قلّ،", 75: "فيه", 76: "زنّ", 78: "وجع…", 79: "متحاولش", 80: None, 81: "لوحدك.", 84: "أنف",
         85: "وأذن.", 89: "مساعدة…", 91: "تسيبها", 92: ["في", "حالها."], 94: "امتياز…", 96: "بيك.", 101: "ماسك", 103: "دلوقتي."})
S.captions()
HOOK = [["القطنة", 0.0], ["اللي", 0.86], ["بتنضّف", 0.90], "/", ["بيها", 1.42], ["ودنك", 1.64], ["كل", 1.96], ["يوم…", 2.18]]
# cover
a(type="bg", src="8-00b", t0=-0.5, cut=True, zoom=[1.0, 1.02], dark=0.8)
a(type="series", text="غلط بنعمله كلنا", t0=-0.5, t1=-0.08, x=540, y=300, inDur=0.01)
a(type="hook", words=[["القطنة…", -0.5], "/", ["بتزقّ", -0.5], ["الشمع", -0.5], "/", ["لجوه!", -0.5, 1]], t0=-0.5, t1=-0.08, top=360)
a(type="top", t0=0)
# hook
a(type="bg", src="8-00a", t0=0, cut=True, zoom=[1.03, 1.22], punch=True)
a(type="hook", words=HOOK, t0=0, t1=2.65, top=300)
a(type="bg", src="@paper", t0=2.8, tr="dive", ox=330, oy=700)
a(type="ear", mode="push", ta=2.9, t0=2.8, t1=5.45)
a(type="sticker", text="بتزقّ الشمع لجوه!", color="r", size=80, t0=3.8, t1=5.45, x=540, y=330, rot=-3, slam=True); S.shake(3.8, 16)
# wax isn't dirt
a(type="bg", src="8-01a", t0=5.58, tr="shift", zoom=[1.04, 1.16], dark=0.8)
a(type="sticker", text="مش وساخة", color="", size=80, t0=6.1, strike=6.6, t1=8.1, x=540, y=560, rot=-2)
a(type="sticker", text="ده بيحمي ودنك", color="g", size=82, t0=7.04, t1=8.1, x=540, y=760, rot=2, slam=True)
# self-cleaning
a(type="bg", src="@paper", t0=8.24, tr="dive", ox=540, oy=820)
a(type="ear", mode="self", t0=8.24, t1=11.85)
a(type="title", html="الودن بتنضّف نفسها", size=74, t0=8.68, t1=11.85, x=540, y=330, color="#262A5C")
a(type="sticker", text="والشمع بيطلع لوحده →", color="g", size=60, t0=9.86, t1=11.85, x=540, y=1290, rot=-1)
# AAO-HNS
a(type="bg", src="8-05a", t0=11.98, tr="shift", zoom=[1.04, 1.16], dark=0.75)
a(type="source", text="AAO-HNS Guideline 2017", t0=12.2, t1=19.7)
a(type="sticker", text="متدخلش حاجة في ودنك", color="r", size=78, t0=14.98, t1=16.9, x=540, y=620, rot=-2, slam=True); S.shake(14.98, 14)
# swab compacts
a(type="bg", src="@paper", t0=17.06, tr="dive", ox=540, oy=820)
a(type="ear", mode="push", ta=17.4, t0=17.06, t1=19.7)
a(type="sticker", text="بتكبس الشمع جوه", color="r", size=74, t0=17.92, t1=19.7, x=540, y=330, rot=-2)
# small objects
a(type="bg", src="8-04a", t0=19.84, tr="shift", zoom=[1.04, 1.16], dark=0.85)
a(type="sticker", text="الدبوس", color="", size=70, t0=21.14, t1=23.1, x=300, y=500, rot=-4)
a(type="sticker", text="المفتاح", color="", size=70, t0=21.76, t1=23.1, x=760, y=500, rot=3)
a(type="sticker", text="الخلّة", color="", size=70, t0=22.46, t1=23.1, x=540, y=680, rot=-2)
a(type="bg", src="@paper", t0=23.22, tr="dive", ox=540, oy=820)
a(type="ear", mode="drum", ta=23.4, tb=24.82, t0=23.22, t1=25.9)
a(type="sticker", text="ممكن تجرح القناة", color="n", size=66, t0=23.66, t1=25.9, x=540, y=300, rot=-2)
a(type="sticker", text="أو تخرم الطبلة!", color="r", size=80, t0=24.82, t1=25.9, x=540, y=440, rot=2, slam=True)
a(type="flash", t0=24.82); S.shake(24.82, 24)
# what to do
a(type="bg", src="8-02a", t0=26.02, tr="shift", zoom=[1.04, 1.16], dark=0.8)
a(type="sticker", text="طب أعمل إيه؟", color="n", size=86, t0=26.02, t1=27.3, x=540, y=600, rot=-3)
a(type="bg", src="@paper", t0=27.44, tr="dive", ox=880, oy=1000)
a(type="ear", mode="ruler", ta=27.74, t0=27.44, t1=28.9)
a(type="title", html="من برّه بس", size=84, t0=28.16, t1=28.9, x=540, y=330, color="#16a05a")
a(type="bg", src="8-02b", t0=29.04, tr="shift", zoom=[1.04, 1.16], dark=0.8)
a(type="sticker", text="بطرف الفوطة", color="g", size=84, t0=29.04, t1=30.8, x=540, y=560, rot=-2, slam=True)
a(type="sticker", text="بعد الحمّام", color="", size=72, t0=29.96, t1=30.8, x=540, y=760, rot=2)
# warning signs
a(type="bg", src="8-03a", t0=30.96, tr="shift", zoom=[1.04, 1.16], dark=0.7)
a(type="sfx", name="ring", d=0.7, t0=33.84, t1=34.5)
a(type="list", x=540, y=680, t0=31.3, t1=36.2, items=[{"text": "انسداد", "t": 31.74, "x": 1}, {"text": "السمع قلّ", "t": 32.56, "x": 1},
  {"text": "زنّ", "t": 33.84, "x": 1}, {"text": "وجع", "t": 34.5, "x": 1}])
a(type="sticker", text="متحاولش لوحدك", color="r", size=76, t0=34.92, t1=36.2, x=540, y=1150, rot=-2, slam=True)
a(type="bg", src="8-05b", t0=36.32, tr="shift", zoom=[1.04, 1.16], dark=0.75)
a(type="sticker", text="روح لدكتور أنف وأذن", color="g", size=76, t0=36.68, t1=37.9, x=540, y=620, rot=-2, slam=True)
a(type="source", text="NHS", t0=31.3, t1=37.9)
# closer
a(type="bg", src="8-07a", t0=38.08, tr="shift", zoom=[1.04, 1.14], dark=0.65)
a(type="sticker", text="ودنك مش محتاجة مساعدة", color="n", size=66, t0=38.08, t1=41.8, x=540, y=520, rot=-2)
a(type="sticker", text="محتاجة تسيبها في حالها", color="g", size=70, t0=40.14, t1=41.8, x=540, y=720, rot=2, slam=True)
# end
a(type="bg", src="8-07b", t0=41.94, tr="shift", zoom=[1.04, 1.12], dark=0.4, blur=5)
a(type="endlogo", t0=42.0, t1=END, x=540, y=620)
a(type="title", html="معمل امتياز… بيهتم بيك", size=62, t0=43.08, t1=END, x=540, y=930)
a(type="share", text="ابعته للي ماسك القطنة دلوقتي", t0=44.12, t1=END, x=540, y=1110)
S.save()
