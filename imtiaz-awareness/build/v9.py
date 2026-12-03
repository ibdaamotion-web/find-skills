"""Video 9 — child diarrhoea. Theme: tank (hydration battery draining/refilling, phone-notification red flags, liquid + flip transitions)."""
from common import Spec
S = Spec("v9", theme="tank"); a = S.add; END = S.END
S.words({2: "إسهال…", 3: "فقطعتي", 11: "بالظبط", 13: "بيجففه.", 18: "البطن…", 24: "وأملاح", 25: "بسرعة.", 27: "منظمة",
         29: "العالمية،", 38: "سنين…", 45: "الجفاف.", 47: "التانية:", 48: "دوا", 49: "وقف", 52: "الصيدلية…", 57: "بتقول:",
         58: "متديهوش", 59: None, 63: "اتناشر", 64: "سنة.", 65: "الصح:", 68: "الجفاف…", 69: "رشفات", 71: "كتير.", 72: "كمّلي",
         75: "العادي.", 78: "يكتبله", 79: "زنك،", 81: "منظمة", 83: "العالمية.", 84: "وروحي", 86: "فورًا", 87: "لو:", 88: "الحفاضات",
         90: "ناشفة", 93: "العادي،", 96: "غايرة،", 98: "نعسان", 99: "ومش", 100: "بيفوق،", 102: "فيه", 105: "البراز.", 107: "امتياز…",
         109: "بيكي", 110: "وبيه.", 115: "أم."})
S.captions()
HOOK = [["ابنك", 0.0], ["عنده", 0.5], ["إسهال…", 0.78, 1], "/", ["فقطعتي", 1.32], ["عنه", 1.76], "/", ["الأكل", 2.08], ["والرضاعة؟", 2.36]]
TK = dict(type="tank", x=150, y=1010, scale=0.75)
# cover
a(type="bg", src="9-01b", t0=-0.5, cut=True, zoom=[1.0, 1.02], dark=0.85)
a(type="series", text="غلط بنعمله كلنا", t0=-0.5, t1=-0.08, x=540, y=300, inDur=0.01)
a(type="hook", words=[["الخطر", -0.5], ["مش", -0.5], "/", ["في", -0.5], ["البطن…", -0.5, 1]], t0=-0.5, t1=-0.08, top=360)
a(**TK, t0=-0.5, t1=-0.08, inDur=0.01, keys=[[-0.5, 18], [0, 18]])
a(type="top", t0=0)
# hook
a(type="bg", src="9-01a", t0=0, cut=True, zoom=[1.03, 1.22], punch=True)
a(type="hook", words=HOOK, t0=0, t1=4.45, top=300)
a(**TK, t0=0.3, t1=37.4, keys=[[0.3, 85], [1.32, 85], [1.9, 62], [2.36, 62], [2.9, 45], [5.38, 45], [6.0, 26], [9.56, 26], [10.4, 14],
                               [28.96, 14], [31.5, 70], [32.42, 70], [33.4, 92]], drip=[[28.96, 31.5]])
a(type="sticker", text="ده بالظبط اللي بيجففه!", color="r", size=72, t0=4.58, t1=6.3, x=600, y=740, rot=-2, slam=True); S.shake(5.38, 18)
# danger is fluid loss (pure motion graphics)
a(type="bg", src="@deep", t0=6.42, tr="liquid", zoom=[1.0, 1.08])
a(type="sticker", text="الخطر مش البطن", color="", size=80, t0=6.42, strike=7.6, t1=11.2, x=600, y=520, rot=-2)
a(type="sticker", text="الجسم بيخسر مية", color="n", size=76, t0=9.08, t1=11.2, x=600, y=720, rot=2)
a(type="sticker", text="وأملاح… بسرعة", color="r", size=76, t0=9.9, t1=11.2, x=600, y=900, rot=-2, slam=True)
# WHO
a(type="bg", src="9-01b", t0=11.4, tr="flip", zoom=[1.04, 1.16], dark=0.6)
a(type="source", text="WHO", t0=11.8, t1=19.4)
a(type="sticker", text="من أكبر أسباب وفاة", color="n", size=70, t0=13.68, t1=19.4, x=600, y=520, rot=-2)
a(type="sticker", text="الأطفال تحت 5 سنين", color="", size=72, t0=14.92, t1=19.4, x=600, y=700, rot=2)
a(type="sticker", text="وأغلبهم من الجفاف", color="r", size=78, t0=18.18, t1=19.4, x=600, y=900, rot=-2, slam=True); S.shake(18.68, 14)
# anti-diarrhoea drug
a(type="bg", src="9-02a", t0=19.56, tr="liquid", zoom=[1.04, 1.16], dark=0.7)
a(type="sticker", text="الغلطة التانية", color="n", size=76, t0=19.56, t1=27.7, x=600, y=480, rot=-2)
a(type="sticker", text="دوا وقف الإسهال", color="", size=76, t0=21.1, strike=25.3, t1=27.7, x=600, y=670, rot=2)
a(type="bg", src="9-02b", t0=24.02, tr="flip", zoom=[1.06, 1.16], dark=0.7)
a(type="sticker", text="ممنوع تحت 12 سنة", color="r", size=82, t0=26.28, t1=27.7, x=600, y=870, rot=-2, slam=True); S.shake(26.76, 14)
a(type="source", text="NHS", t0=22.76, t1=27.7)
# the right way: refill
a(type="bg", src="9-03a", t0=27.88, tr="liquid", zoom=[1.04, 1.16], dark=0.7)
a(type="sticker", text="الصح", color="g", size=96, t0=27.88, t1=31.85, x=600, y=430, rot=-3, slam=True)
a(type="sticker", text="محلول معالجة الجفاف", color="", size=70, t0=28.96, t1=31.85, x=600, y=620, rot=2)
a(type="sticker", text="رشفات صغيرة… كتير", color="n", size=70, t0=30.14, t1=31.85, x=600, y=800, rot=-2)
a(type="bg", src="9-04a", t0=32.0, tr="flip", zoom=[1.04, 1.16], dark=0.7)
a(type="sticker", text="كمّلي الرضاعة", color="g", size=78, t0=32.42, t1=33.75, x=600, y=520, rot=-2)
a(type="bg", src="9-05a", t0=32.92, tr="flip", zoom=[1.04, 1.16], dark=0.7)
a(type="sticker", text="والأكل العادي", color="g", size=78, t0=32.92, t1=33.75, x=600, y=700, rot=2)
# zinc (pure motion graphics)
a(type="bg", src="@deep", t0=33.9, tr="liquid", zoom=[1.0, 1.08])
a(type="sticker", text="الدكتور ممكن يكتبله", color="n", size=70, t0=34.48, t1=37.45, x=600, y=560, rot=-2)
a(type="sticker", text="زنك", color="g", size=140, t0=35.06, t1=37.45, x=600, y=790, rot=3, slam=True); S.shake(35.06, 12)
a(type="source", text="WHO", t0=35.58, t1=37.45)
# red flags as notifications
a(type="bg", src="9-04b", t0=37.6, tr="flip", zoom=[1.04, 1.16], dark=0.5, blur=6)
a(type="title", html="روحي للدكتور فورًا لو:", size=70, t0=37.6, t1=45.95, x=540, y=330, color="#ffd84a")
a(type="notifs", x=540, y=820, t0=39.0, t1=45.95, items=[{"text": "الحفاضات ناشفة عن العادي", "t": 39.62},
  {"text": "عينه غايرة", "t": 42.1}, {"text": "نعسان ومش بيفوق", "t": 43.28}, {"text": "فيه دم في البراز", "t": 44.78}])
a(type="source", text="NHS · WHO", t0=39.6, t1=45.95)
# end (pure motion graphics)
a(type="bg", src="@deep", t0=46.12, tr="liquid", zoom=[1.0, 1.06])
a(type="endlogo", t0=46.2, t1=END, x=540, y=640)
a(type="title", html="معمل امتياز… بيهتم بيكي وبيه", size=60, t0=47.34, t1=END, x=540, y=950)
a(type="share", text="شاركيه مع كل أم", t0=49.14, t1=END, x=540, y=1130)
S.save()
