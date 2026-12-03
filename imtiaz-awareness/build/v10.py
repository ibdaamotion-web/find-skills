"""Video 10 — ankle sprain. Theme: xray (scanner sweep over an ankle X-ray, falling no-entry signs, 3D flip step tiles, ice ring timer, scan/shutter transitions). All motion graphics, no photos."""
from common import Spec
S = Spec("v10", theme="xray"); a = S.add; END = S.END
S.words({1: "اتلوت…", 2: "وأول", 4: None, 5: None, 6: "دلكتها", 8: "السخن؟", 11: "تزوّد", 12: "التورم", 13: "والإصابة.",
         15: "إرشادات", 17: "البريطانية:", 18: "أول", 19: "تلات", 20: "أيام،", 21: "ابعد", 23: "أربع", 24: "حاجات…",
         25: "السخونية،", 26: "والكحول،", 27: "والجري،", 28: "والدلك.", 29: "الصح،", 34: "البريطانية:", 36: "رجلك…", 38: "الحركة.",
         39: ["تلج", "ملفوف"], 40: ["في", "فوطة،"], 42: "عشرين", 44: "كل", 47: "تلاتة…", 52: "طول.", 53: "رباط", 56: "خانق.",
         57: "وارفع", 60: "مخدة.", 64: "كله:", 70: "الإصابة،", 76: "خالص،", 79: "متغير،", 81: "فيه", 82: "تنميل…",
         87: "ومحتاجة", 89: "وأشعة.", 90: None, 91: "الالتواء", 92: "بيخف…", 94: "سيبته", 95: "يخف", 96: "صح.",
         98: "امتياز…", 100: "بيك.", 107: "كورة."})
S.captions()
HOOK = [["رجلك", 0.0], ["اتلوت…", 0.6, 1], "/", ["دلكتها", 2.04], "/", ["بالزيت", 2.3], ["السخن؟", 2.68, 1]]
FT = dict(type="xfoot", x=540, y=1020, scale=0.95)
# cover
a(type="bg", src="@xray", t0=-0.5, cut=True, zoom=[1.0, 1.0])
a(type="series", text="غلط بنعمله كلنا", t0=-0.5, t1=-0.08, x=540, y=300, inDur=0.01)
a(type="hook", words=[["الدلك", -0.5], ["بيبوّظ", -0.5], "/", ["الالتواء", -0.5, 1]], t0=-0.5, t1=-0.08, top=360)
a(**FT, t0=-0.5, t1=-0.08, ta=-0.5 - 1.3, tl=-0.5, ts=-0.5)
a(type="top", t0=0)
# hook: scan reveals the ankle, ligament flashes red on "اتلوت"
a(type="bg", src="@xray", t0=0, cut=True, zoom=[1.02, 1.12], punch=True)
a(type="hook", words=HOOK, t0=0, t1=3.55, top=300)
a(**FT, t0=0.0, t1=6.35, ta=0.0, tl=0.6, ts=2.3)
a(type="sticker", text="كده بتزوّد التورّم", color="r", size=74, t0=4.06, t1=6.35, x=600, y=560, rot=-2, slam=True); S.shake(4.78, 18)
# NHS: first 3 days
a(type="bg", src="@xray", t0=6.46, tr="scan", gx=30, zoom=[1.0, 1.08])
a(type="source", text="NHS", t0=6.9, t1=9.7)
a(type="sticker", text="أول", color="n", size=80, t0=8.42, t1=9.7, x=540, y=620, rot=-2)
a(type="sticker", text="72 ساعة", color="r", size=150, t0=9.02, t1=9.7, x=540, y=860, rot=2, slam=True); S.shake(9.02, 14)
# 4 forbidden things fall as no-entry signs
a(type="bg", src="@xray", t0=9.78, tr="shutter", gx=70, zoom=[1.0, 1.06])
a(type="title", html="ابعد عن 4 حاجات", size=76, t0=9.78, t1=15.85, x=540, y=330, color="#5ee3ff")
a(type="nosigns", x=540, y=1000, t0=11.4, t1=15.85, items=[{"text": "السخونية", "icon": "heat", "t": 11.7},
  {"text": "الكحول", "icon": "alcohol", "t": 12.6}, {"text": "الجري", "icon": "run", "t": 13.6}, {"text": "الدلك", "icon": "massage", "t": 14.34}])
a(type="source", text="NHS", t0=11.0, t1=15.85)
# the right way
a(type="bg", src="@xray", t0=15.94, tr="scan", gx=50, zoom=[1.0, 1.08])
a(type="sticker", text="الصح", color="g", size=130, t0=15.94, t1=19.45, x=540, y=640, rot=-3, slam=True); S.shake(15.94, 12)
a(type="sticker", text="هيئة الخدمات الصحية البريطانية", color="n", size=56, t0=17.2, t1=19.45, x=540, y=880, rot=2)
a(type="source", text="NHS", t0=17.2, t1=19.45)
a(type="bg", src="@xray", t0=19.56, tr="shutter", gx=40, zoom=[1.0, 1.06])
a(type="tiles", x=540, y=900, t0=19.56, t1=22.4, items=[{"text": "راحة", "t": 19.56}, {"text": "تلج", "t": 99}, {"text": "رباط ضاغط", "t": 99}, {"text": "ارفع رجلك", "t": 99}])
a(type="sticker", text="قلّل الحركة", color="n", size=72, t0=20.62, t1=22.4, x=540, y=520, rot=-2)
# ice ring timer
a(type="bg", src="@xray", t0=22.52, tr="scan", gx=60, zoom=[1.0, 1.08])
a(type="sticker", text="تلج ملفوف في فوطة", color="n", size=70, t0=22.52, t1=27.75, x=540, y=360, rot=-2)
a(type="segring", unit="دقيقة", x=540, y=900, t0=23.6, c0=23.8, cdur=1.2, t1=27.75, sub="كل ساعتين أو تلاتة")
a(type="sticker", text="مش على الجلد!", color="r", size=74, t0=26.24, t1=27.75, x=540, y=1420, rot=2, slam=True); S.shake(26.58, 10)
# compression + elevate
a(type="bg", src="@xray", t0=27.86, tr="shutter", gx=40, zoom=[1.0, 1.06])
a(type="tiles", x=540, y=900, t0=27.86, t1=32.4, items=[{"text": "راحة", "t": 27.0}, {"text": "تلج", "t": 27.0}, {"text": "رباط ضاغط", "t": 27.86}, {"text": "ارفع رجلك", "t": 30.4}])
a(type="sticker", text="ضاغط… مش خانق", color="r", size=70, t0=29.16, t1=32.4, x=540, y=440, rot=-2)
a(type="sticker", text="على مخدة", color="g", size=70, t0=31.38, t1=32.4, x=540, y=590, rot=2)
# red flags
a(type="bg", src="@xray", t0=32.54, tr="scan", gx=50, zoom=[1.0, 1.08])
a(type="title", html="وأهم من ده كله", size=76, t0=32.54, t1=40.5, x=540, y=330, color="#ff6a5f")
a(type="tiles", red=True, x=540, y=900, t0=34.3, t1=40.5, items=[{"text": "صوت طقّة", "t": 35.34},
  {"text": "مش قادر تقف", "t": 37.08}, {"text": "شكلها متغير", "t": 38.8}, {"text": "تنميل", "t": 39.88}])
a(type="source", text="NHS · nidirect", t0=35.3, t1=40.5)
# fracture
a(type="bg", src="@xray", t0=40.62, tr="shutter", gx=50, zoom=[1.0, 1.06])
a(**FT, t0=40.62, t1=43.95, ta=40.62, tc=41.56)
a(type="sticker", text="ممكن تكون كسر", color="r", size=84, t0=41.56, t1=43.95, x=540, y=440, rot=-2, slam=True); S.shake(41.56, 20)
a(type="sticker", text="دكتور + أشعة", color="n", size=76, t0=42.72, t1=43.95, x=540, y=1560, rot=2)
# heals right
a(type="bg", src="@xray", t0=44.04, tr="scan", gx=50, zoom=[1.0, 1.06])
a(**FT, t0=44.04, t1=47.35, ta=44.04, heal=True)
a(type="sticker", text="بيخف… لو سيبته يخف صح", color="g", size=68, t0=44.94, t1=47.35, x=540, y=440, rot=-2)
# end
a(type="bg", src="@deep", t0=47.46, tr="scan", zoom=[1.0, 1.06])
a(type="endlogo", t0=47.5, t1=END, x=540, y=640)
a(type="title", html="معمل امتياز… بيهتم بيك", size=62, t0=48.6, t1=END, x=540, y=950)
a(type="share", text="شاركه مع كل اللي بيلعبوا كورة", t0=49.7, t1=END, x=540, y=1130)
S.save()
