"""Video 6 — stroke. Theme: neuro (running brain-cell counter, FAST kinetic words, phone keypad, heartbeat pulse + push transitions)."""
from common import Spec
S = Spec("v6", theme="neuro"); a = S.add; END = S.END
S.words({1: "حد", 3: "بُقه", 6: "وقلتله:", 7: None, 10: "وهتروق…", 13: "بتعدّي،", 19: "عصبية.", 24: "إرهاق…", 30: "المخ.",
         35: "غلطتين:", 36: "نستنى…", 40: "عصير،", 43: "ميقدرش", 44: None, 45: "يبلع،", 46: "فيتشرّق.", 48: "أربع", 49: "كلمات:",
         50: "وِش،", 51: "دراع،", 52: "كلام،", 53: "وقت.", 54: "الوش:", 56: "يبتسم،", 59: "بيقع؟", 60: "الدراع:", 63: "الاتنين،",
         65: "بينزل؟", 66: "الكلام:", 70: "مفهوم؟", 74: "علامة…", 76: "الوقت:", 78: "بالإسعاف", 82: "تلاتة", 83: "فورًا،",
         87: "الأعراض", 89: "فيها.", 93: "بيدوّب", 94: "الجلطة…", 96: "أحسن", 99: "بدري،", 100: "وغالبًا", 101: "جوه", 102: "أربع",
         106: "أول", 107: "الأعراض.", 112: "الدماغية…", 116: "أربعة", 118: ["خمسة", "وعشرين"], 119: "سنة،", 121: "تجيله", 122: None,
         125: "حياته.", 126: "معمل", 127: "امتياز…", 129: "بيك.", 131: "الفيديو…", 133: "بتفرق."})
S.captions()
HOOK = [["لو", 0.0], ["حد", 0.28], ["قدامك", 0.58], "/", ["بُقه", 1.04], ["مال", 1.54, 1], ["فجأة…", 1.70, 1]]
# cover
a(type="bg", src="6-03b", t0=-0.5, cut=True, zoom=[1.0, 1.02], dark=0.85)
a(type="series", text="غلط بنعمله كلنا", t0=-0.5, t1=-0.08, x=540, y=300, inDur=0.01)
a(type="hook", words=[["«نام", -0.5], ["شوية", -0.5], "/", ["وهتروق»", -0.5, 1]], t0=-0.5, t1=-0.08, top=360)
a(type="sticker", text="أخطر جملة مع الجلطة", color="r", size=72, t0=-0.5, t1=-0.08, x=540, y=760, rot=-3, inDur=0.01)
a(type="top", t0=0)
# hook
a(type="bg", src="6-00a", t0=0, cut=True, zoom=[1.03, 1.2], punch=True)
a(type="hook", words=HOOK, t0=0, t1=4.1, top=300)
a(type="sticker", text="«نام شوية وهتروق»", color="", size=74, t0=2.22, strike=3.6, t1=4.1, x=540, y=700, rot=-2)
S.shake(1.54, 14)
a(type="vig", t0=4.24, t1=8.0)
a(type="counter", from_=0, to=1900000, size=150, t0=4.24, c0=4.58, cdur=2.8, t1=8.0, sub="خلية عصبية بتضيع كل دقيقة", x=540, y=760)
a(type="source", text="Saver · Stroke 2006", t0=5.3, t1=8.0)
a(type="ncount", label="خلايا مخ ضايعة", t0=8.1, t1=56.1, x=830, y=300, fast=[14.0, 19.0],
  keys=[[8.1, 0], [14.0, 190000], [19.0, 760000], [56.1, 1930000]])
# not tiredness — a stroke
a(type="bg", src="6-00b", t0=8.16, tr="pulse", zoom=[1.04, 1.16], dark=0.7)
a(type="sticker", text="مش تعب", color="", size=78, t0=8.8, strike=9.3, t1=11.7, x=540, y=560, rot=-2)
a(type="sticker", text="ولا إرهاق", color="", size=78, t0=9.5, strike=10.0, t1=11.7, x=540, y=740, rot=2)
a(type="sticker", text="ممكن تكون جلطة في المخ!", color="r", size=72, t0=10.98, t1=11.7, x=540, y=940, rot=-2, slam=True)
a(type="flash", t0=10.98); S.shake(10.98, 22)
# two mistakes
a(type="bg", src="6-01a", t0=11.88, tr="push", zoom=[1.04, 1.16], dark=0.7)
a(type="sticker", text="غلطتين", color="n", size=84, t0=13.18, t1=19.1, x=540, y=500, rot=-3)
a(type="sticker", text="1  نستنى…", color="r", size=76, t0=14.0, t1=19.1, x=540, y=690, rot=2)
a(type="vig", t0=14.0, t1=19.1)
a(type="bg", src="6-01b", t0=16.64, tr="pulse", zoom=[1.06, 1.16], dark=0.7)
a(type="sticker", text="2  مية أو عصير", color="r", size=76, t0=14.94, t1=19.1, x=540, y=870, rot=-2)
a(type="sticker", text="ممكن يتشرّق!", color="", size=80, t0=18.04, t1=19.1, x=540, y=1060, rot=3, slam=True); S.shake(18.04, 18)
a(type="source", text="St John Ambulance", t0=15.5, t1=19.1)
# FAST words
a(type="bg", src="6-02a", t0=19.26, tr="pulse", zoom=[1.08, 1.2], dark=0.45, blur=8)
a(type="title", html="افتكر 4 كلمات", size=80, t0=19.4, t1=21.0, x=540, y=760)
for k, (w, ic, t) in enumerate([("وِش", "face", 21.18), ("دراع", "arm", 21.84), ("كلام", "speech", 22.74), ("وقت", "clock", 23.66)]):
    a(type="kword", text=w, icon=ic, t0=t, t1=[21.75, 22.65, 23.55, 24.5][k], x=540, y=760); S.shake(t, 14, 0.3)
FB = dict(type="fbar", x=540, y=420, t1=42.3)
a(**FB, t0=24.64, items=[{"text": "وِش", "t": 24.64}, {"text": "دراع", "t": 28.08}, {"text": "كلام", "t": 31.96}, {"text": "وقت", "t": 36.3}])
# face
a(type="bg", src="6-05a", t0=24.64, tr="push", zoom=[1.04, 1.16], dark=0.8)
a(type="sticker", text="لما يبتسم", color="n", size=78, t0=25.88, t1=27.9, x=540, y=620, rot=-2)
a(type="sticker", text="جنب بيقع؟", color="r", size=86, t0=26.46, t1=27.9, x=540, y=820, rot=2, slam=True)
# arm
a(type="bg", src="6-03a", t0=28.08, tr="push", zoom=[1.04, 1.16], dark=0.8)
a(type="sticker", text="يرفع الاتنين", color="n", size=78, t0=29.28, t1=31.8, x=540, y=620, rot=-2)
a(type="sticker", text="واحد بينزل؟", color="r", size=86, t0=30.28, t1=31.8, x=540, y=820, rot=2, slam=True)
# speech
a(type="bg", src="6-05b", t0=31.96, tr="push", zoom=[1.04, 1.16], dark=0.7, blur=4)
a(type="sticker", text="تقيل؟", color="n", size=86, t0=32.72, t1=34.5, x=540, y=620, rot=-2)
a(type="sticker", text="مش مفهوم؟", color="r", size=86, t0=33.56, t1=34.5, x=540, y=820, rot=2, slam=True)
# time -> call
a(type="bg", src="6-04a", t0=34.68, tr="pulse", zoom=[1.04, 1.16], dark=0.55, blur=5)
a(type="sticker", text="أي علامة = اتصل فورًا", color="r", size=72, t0=35.26, t1=37.3, x=540, y=760, rot=-2)
a(type="phone", x=540, y=860, t0=37.46, t1=40.3, items=[{"d": "1", "t": 38.84}, {"d": "2", "t": 39.22}, {"d": "3", "t": 39.46}])
a(type="sticker", text="فورًا!", color="r", size=96, t0=39.84, t1=40.3, x=540, y=440, rot=-4, slam=True); S.shake(39.84, 20)
a(type="source", text="NHS", t0=36.3, t1=42.3)
a(type="bg", src="6-02b", t0=40.48, tr="push", zoom=[1.04, 1.16], dark=0.7)
a(type="sticker", text="واكتب الساعة", color="n", size=82, t0=40.48, t1=42.3, x=540, y=560, rot=-2)
a(type="sticker", text="اللي الأعراض بدأت فيها", color="", size=70, t0=41.36, t1=42.3, x=540, y=760, rot=2)
# treatment window
a(type="bg", src="6-06a", t0=42.5, tr="push", zoom=[1.04, 1.16], dark=0.6)
a(type="sticker", text="فيه علاج بيدوّب الجلطة", color="g", size=70, t0=43.0, t1=49.0, x=540, y=520, rot=-2)
a(type="sticker", text="كل ما بدري… أحسن", color="n", size=72, t0=44.28, t1=49.0, x=540, y=700, rot=2)
a(type="bg", src="6-06b", t0=45.92, tr="pulse", zoom=[1.06, 1.16], dark=0.6)
a(type="sticker", text="غالبًا جوه 4 ساعات ونص", color="r", size=84, t0=46.8, t1=49.0, x=540, y=900, rot=-3, slam=True); S.shake(46.8, 14)
a(type="source", text="NHS", t0=43.0, t1=49.0)
# WSO 1 in 4
a(type="bg", src="6-07a", t0=49.18, tr="pulse", zoom=[1.04, 1.14], dark=0.45, blur=6)
a(type="people", n=4, hl=0, tr_=52.78, t0=51.78, t1=56.1, sub="واحد من كل 4 فوق 25 سنة", x=540, y=780)
a(type="source", text="World Stroke Organization", t0=49.8, t1=56.1)
# end
a(type="bg", src="6-07b", t0=56.32, tr="push", zoom=[1.04, 1.12], dark=0.4, blur=5)
a(type="endlogo", t0=56.4, t1=END, x=540, y=640)
a(type="title", html="معمل امتياز… بيهتم بيك", size=62, t0=57.34, t1=END, x=540, y=950)
a(type="share", text="شارك… الدقيقة بتفرق", t0=58.48, t1=END, x=540, y=1130)
S.save()
