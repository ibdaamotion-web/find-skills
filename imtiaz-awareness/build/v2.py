"""Video 2 — seizure. Theme: emergency monitor (ECG strip, glitch cuts, myth/fact, numbered steps, dial pad)."""
from common import Spec
S = Spec("v2", theme="monitor"); a = S.add; END = S.END
S.words({4: "أوعى", 5: None, 6: "تحط", 9: "بوقه.", 14: "سنانه", 16: "تعوّر", 18: "انت.", 19: "إحنا", 21: "إن", 25: "لسانه…",
         27: "إن", 28: "مفيش", 29: None, 32: "لسانه،", 35: "الصرع", 36: "الأمريكية.", 44: "ومتمسكش", 45: None, 47: "ومتديلوش",
         48: None, 49: "بصلة", 50: "يشمها.", 51: "الصح:", 56: "الساعة.", 58: "أي", 60: "حواليه", 62: "تعوّره،", 63: "وحط",
         67: "راسه.", 71: "نيّمه", 76: "كويس.", 80: "أكتر", 83: "دقايق…", 89: "تلاتة", 90: "فورًا.", 96: "إنسان", 98: "صرع،",
         102: "العالمية…", 103: "ولحد", 105: ["في", "المية"], 112: "بالعلاج", 113: "الصح.", 114: "الصرع", 118: "مس…",
         119: ["ده", "مرض"], 121: "المخ،", 122: "وله", 123: "علاج.", 126: "بيهتم", 127: "بيك.", 132: "يشوفه", 133: "ينقذ"})
S.captions()
HOOK = [["لو", 0.0], ["شفت", 0.38], ["حد", 0.66], "/", ["بيتشنج…", 0.9, 1]]
# cover
a(type="bg", src="2-00b", t0=-0.5, cut=True, zoom=[1.0, 1.02])
a(type="series", text="غلط بنعمله كلنا", t0=-0.5, t1=-0.08, x=540, y=380, inDur=0.01)
a(type="hook", words=[[w[0], -0.5] + w[2:] if w != "/" else w for w in HOOK], t0=-0.5, t1=-0.08, top=440)
a(type="sticker", text="أوعى تحط حاجة في بوقه!", color="r", size=74, t0=-0.5, t1=-0.08, x=540, y=880, rot=-3, inDur=0.01)
a(type="top", t0=0); a(type="ecg", t0=0, t1=51.0); a(type="scan", t0=0, t1=END)
# hook
a(type="bg", src="2-00a", t0=0, tr="glitch", zoom=[1.04, 1.2], punch=True)
a(type="hook", words=HOOK, t0=0, t1=3.3, top=340)
a(type="flash", t0=1.72); S.shake(1.72, 26)
a(type="sticker", text="أوعى تحط حاجة في بوقه!", color="r", size=76, t0=1.72, t1=3.3, x=540, y=760, rot=-3, slam=True)
# why
a(type="bg", src="2-02a", t0=3.42, tr="glitch", zoom=[1.06, 1.18])
a(type="sticker", text="ممكن تكسر سنانه", color="n", size=66, t0=4.34, t1=7.1, x=540, y=560, rot=-2)
a(type="sticker", text="أو تعوّر صوابعك انت", color="r", size=66, t0=5.62, t1=7.1, x=540, y=760, rot=2); S.shake(6.0, 10)
# myth / fact
a(type="bg", src="2-01a", t0=7.2, tr="glitch", zoom=[1.04, 1.16], dark=0.55)
a(type="mythfact", myth="اللي بيتشنج بيبلع لسانه", fact="مفيش حد بيبلع لسانه", t0=8.0, tf=10.94, t1=14.4, x=540, y=760)
S.shake(10.94, 12)
a(type="source", text="Epilepsy Foundation", t0=12.3, t1=21.2)
# don'ts
a(type="bg", src="2-02b", t0=14.5, tr="whip", dir=1, zoom=[1.06, 1.16], dark=0.5, blur=5)
for k, (lab, t) in enumerate([("ولا معلقة", 15.54), ("ولا مفتاح", 16.5), ("ولا صوابعك", 17.34)]):
    a(type="sticker", text=lab, color="", size=70, t0=t, strike=t + 0.35, t1=18.1, x=540, y=520 + k * 190, rot=[-2, 2, -1][k])
for k, (lab, t) in enumerate([("متمسكش حركته", 18.44), ("متديلوش بصلة يشمها", 19.84)]):
    a(type="sticker", text=lab, color="n", size=64, t0=t, strike=t + 0.4, t1=21.2, x=540, y=600 + k * 200, rot=[2, -2][k])
# the right way: numbered steps
a(type="bg", src="2-03a", t0=21.3, tr="glitch", zoom=[1.04, 1.14], dark=0.75)
a(type="sticker", text="الصح", color="g", size=96, t0=21.3, t1=32.2, x=540, y=470, rot=-3, slam=True); S.shake(21.3, 12)
a(type="bg", src="2-03b", t0=26.9, tr="whip", dir=-1, zoom=[1.06, 1.16], dark=0.75)
a(type="bg", src="2-04a", t0=29.48, tr="whip", dir=1, zoom=[1.06, 1.16], dark=0.75)
a(type="steps", x=540, y=640, t0=22.2, t1=32.2, items=[
    {"n": "1", "text": "خليك هادي وبص في الساعة", "t": 22.28}, {"n": "2", "text": "شيل أي حاجة ممكن تعوّره", "t": 24.62},
    {"n": "3", "text": "حاجة طرية تحت راسه", "t": 26.92}, {"n": "4", "text": "نيّمه على جنبه", "t": 29.48}])
a(type="source", text="CDC", t0=22.2, t1=37.8)
# 5 minutes -> 123
a(type="bg", src="2-04b", t0=32.3, tr="glitch", zoom=[1.08, 1.2], dark=0.4, blur=7)
a(type="vig", t0=33.0, t1=37.8)
a(type="timer", to=5, t0=32.45, c0=33.78, cdur=0.9, t1=34.7, sub="أكتر من 5 دقايق؟", x=540, y=820)
a(type="dial", x=540, y=800, t0=34.8, t1=37.8, sub="الإسعاف", items=[{"d": "1", "t": 35.92}, {"d": "2", "t": 36.24}, {"d": "3", "t": 36.48}])
a(type="sticker", text="فورًا!", color="r", size=96, t0=36.84, t1=37.8, x=540, y=1180, rot=-4, slam=True); S.shake(36.84, 18)
# WHO numbers
a(type="bg", src="2-05a", t0=37.9, tr="zoom", zoom=[1.08, 1.2], dark=0.4, blur=7)
a(type="counter", from_=0, to=50000000, size=150, t0=38.5, c0=38.96, cdur=1.0, t1=42.7, sub="إنسان عندهم صرع", x=540, y=780)
a(type="donut", pct=70, t0=42.8, c0=43.32, cdur=1.1, t1=46.7, sub="ممكن يعيشوا من غير نوبات", x=540, y=800)
a(type="source", text="WHO", t0=41.2, t1=46.7)
# stigma
a(type="bg", src="2-05b", t0=46.84, tr="whip", dir=-1, zoom=[1.04, 1.14], dark=0.5)
a(type="sticker", text="مش عيب ولا مس", color="n", size=76, t0=47.58, strike=None, t1=51.1, x=540, y=560, rot=-2)
a(type="sticker", text="ده مرض… وله علاج", color="g", size=80, t0=48.48, t1=51.1, x=540, y=780, rot=2, slam=True); S.shake(48.48, 10)
# end
a(type="wipe", t0=51.2)
a(type="bg", src="2-03b", t0=51.2, tr="wipe", zoom=[1.04, 1.12], dark=0.35, blur=4)
a(type="endlogo", t0=51.3, t1=END, x=540, y=680)
a(type="title", html="معمل امتياز… بيهتم بيك", size=62, t0=52.42, t1=END, x=540, y=990)
a(type="share", text="شارك… يمكن تنقذ حد", t0=53.82, t1=END, x=540, y=1170)
S.save()
