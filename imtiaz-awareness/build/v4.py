"""Video 4 — baby habits. Theme: story (warm paper storybook, iris + page-turn transitions, habit dots, months ruler)."""
from common import Spec
S = Spec("v4", theme="story"); a = S.add; END = S.END
S.words({0: "الكحل", 9: "حلوة…", 13: "رصاص", 14: "بيأذي", 15: "مخه.", 20: "بتحذّر:", 24: "الكحل", 29: "الرصاص،",
         32: ["اتعرضوا", "له،"], 33: "الرصاص", 37: "أعلى.", 39: "الكحل", 40: "بس…", 41: "الينسون", 44: "المية…", 46: "ست",
         47: "شهور،", 48: "الرضيع", 50: "محتاجهم.", 51: "منظمة", 54: "بتقول:", 56: "ست", 57: "شهور…", 60: "بس.",
         61: "والعسل؟", 65: "سنة…", 70: "البوتيوليزم،", 76: "الأمريكية.", 78: "النوم…", 80: "ينام", 82: "ضهره،", 85: "ثابتة،",
         91: "حواليه،", 96: "الأطفال.", 97: "العادات", 99: "اتعلمناها", 101: "حب…", 106: "تانية.", 108: "امتياز…",
         110: "بيكي", 111: "وبيه.", 112: "شارك", 114: ["مع", "كل"], 116: "جديدة."})
S.captions()
HOOK = [["الكحل", 0.0], ["اللي", 0.72], ["بتحطيه", 0.84], "/", ["في", 1.34], ["عين", 1.38], ["ابنك…", 1.56], "/",
        ["ممكن", 3.58], ["يكون", 3.90], ["فيه", 4.12], "/", ["رصاص", 4.32, 1]]
a(type="paper", t0=-0.5, t1=END)
# cover
a(type="bg", src="4-00b", t0=-0.5, cut=True, zoom=[1.0, 1.02])
a(type="series", text="غلط بنعمله كلنا", t0=-0.5, t1=-0.08, x=540, y=250, inDur=0.01)
a(type="hook", words=[[w[0], -0.5] + w[2:] if w != "/" else w for w in HOOK], t0=-0.5, t1=-0.08, top=300)
a(type="element", z=82, sym="Pb", name="رصاص", t0=-0.5, t1=-0.08, x=540, y=1150, inDur=0.01)
a(type="top", t0=0)
# hook
a(type="bg", src="4-00a", t0=0, cut=True, zoom=[1.03, 1.2], punch=True)
a(type="hook", words=HOOK, t0=0, t1=6.5, top=250)
a(type="element", z=82, sym="Pb", name="رصاص", t0=4.32, t1=6.5, x=540, y=1110); S.shake(4.32, 24)
a(type="dots", t0=0.3, t1=44.9, x=540, y=215, items=[{"t": 4.32}, {"t": 17.6}, {"t": 27.74}, {"t": 36.12}])
# FDA
a(type="bg", src="4-01a", t0=6.62, tr="iris", zoom=[1.04, 1.16])
a(type="source", text="FDA", t0=7.0, t1=15.9)
a(type="sticker", text="FDA بتحذّر", color="r", size=80, t0=8.2, t1=12.0, x=540, y=470, rot=-3, slam=True); S.shake(8.2, 10)
a(type="sticker", text="أنواع كتير من الكحل", color="", size=66, t0=9.26, t1=12.0, x=540, y=680, rot=2)
a(type="sticker", text="فيها رصاص عالي", color="n", size=66, t0=10.84, t1=12.0, x=540, y=860, rot=-1)
a(type="bg", src="4-01b", t0=12.1, tr="page", zoom=[1.04, 1.14], dark=0.7)
a(type="sticker", text="الأطفال اللي اتعرضوا له", color="", size=66, t0=12.3, t1=15.9, x=540, y=520, rot=-2)
a(type="sticker", text="الرصاص في دمهم أعلى ↑", color="r", size=78, t0=14.74, t1=15.9, x=540, y=740, rot=2, slam=True); S.shake(14.74, 12)
# anise / water
a(type="bg", src="4-02a", t0=16.06, tr="page", zoom=[1.04, 1.16])
a(type="sticker", text="ومش الكحل بس…", color="n", size=76, t0=16.1, t1=17.4, x=540, y=520, rot=-2)
for k, (lab, t) in enumerate([("ينسون", 17.6), ("كراوية", 18.38), ("مية", 19.68)]):
    a(type="sticker", text=lab, color="", size=74, t0=t, strike=21.94, t1=23.1, x=[760, 320, 540][k], y=[460, 460, 640][k], rot=[-4, 3, -2][k])
a(type="months", title="قبل 6 شهور: مش محتاجهم", max=12, upto=6, color="#DD352A", t0=20.38, c0=20.64, cdur=0.8, t1=23.1, x=540, y=930)
# WHO
a(type="bg", src="4-03a", t0=23.3, tr="iris", zoom=[1.04, 1.14])
a(type="months", title="أول 6 شهور", max=12, upto=6, color="#16a05a", t0=24.82, c0=25.12, cdur=0.8, t1=27.6, x=540, y=560)
a(type="sticker", text="رضاعة طبيعية بس", color="g", size=84, t0=25.96, t1=27.6, x=540, y=860, rot=-2, slam=True); S.shake(25.96, 10)
a(type="source", text="WHO", t0=24.2, t1=27.6)
# honey
a(type="bg", src="4-04a", t0=27.74, tr="page", zoom=[1.04, 1.16])
a(type="sticker", text="العسل", color="", size=90, t0=27.8, t1=35.9, x=540, y=440, rot=-3)
a(type="sticker", text="ممنوع خالص", color="r", size=86, t0=28.82, t1=35.9, x=540, y=630, rot=2, slam=True); S.shake(28.82, 16)
a(type="months", title="قبل سنة", max=12, upto=12, color="#DD352A", t0=29.98, c0=30.1, cdur=0.8, t1=31.1, x=540, y=900)
a(type="sticker", text="ممكن يسبب تسمم:", color="n", size=62, t0=31.3, t1=35.9, x=540, y=850, rot=-1)
a(type="sticker", text="البوتيوليزم", color="", size=84, t0=32.48, t1=35.9, x=540, y=1020, rot=2)
a(type="source", text="CDC", t0=33.38, t1=35.9)
# safe sleep
a(type="bg", src="4-05a", t0=36.12, tr="iris", zoom=[1.04, 1.14], dark=0.75)
a(type="list", x=540, y=720, t0=36.2, t1=44.9, items=[{"text": "على ضهره", "t": 38.24}, {"text": "مرتبة ثابتة", "t": 39.08},
  {"text": "من غير مخدات", "t": 40.44}, {"text": "ولا ألعاب حواليه", "t": 41.4}])
a(type="source", text="AAP", t0=42.58, t1=44.9)
# outro
a(type="bg", src="4-03b", t0=45.28, tr="page", zoom=[1.04, 1.14], dark=0.75)
a(type="title", html="اتعلمناها من حب…", size=80, t0=45.82, t1=49.7, x=540, y=560)
a(type="sticker", text="بس العلم بيقول حاجة تانية", color="g", size=70, t0=47.62, t1=49.7, x=540, y=780, rot=-2, slam=True)
a(type="bg", src="4-05b", t0=49.86, tr="iris", zoom=[1.04, 1.12], dark=0.4, blur=5)
a(type="endlogo", t0=49.9, t1=END, x=540, y=620)
a(type="title", html="معمل امتياز… بيهتم بيكي وبيه", size=60, t0=51.04, t1=END, x=540, y=930)
a(type="share", text="شاركيه مع كل أم جديدة", t0=53.58, t1=END, x=540, y=1110)
S.save()
