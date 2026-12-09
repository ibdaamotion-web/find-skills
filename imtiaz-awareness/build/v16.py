"""V16 — charcoal / carbon monoxide. Theme neuro."""
from s4 import S4
S = S4(16, theme="neuro"); a = S.add; END = S.END
S.caps()
HOOK = [["أدفى", 0.0], ["ليلة", 0.6], ["في", 0.9], ["الشتا…", 1.0, 1], "/", ["ممكن", 1.8], ["تبقى", 2.2], ["آخر", 2.6, 1], ["ليلة", 3.0, 1]]
a(type="bg", src="16-p01", t0=-0.8, cut=True, zoom=[1.0, 1.02], dark=0.72)
a(type="series", text="غلط بنعمله كلنا", t0=-0.8, t1=-0.08, x=540, y=300, inDur=0.01)
a(type="hook", words=[[w[0], -0.8] + w[2:] if w != "/" else w for w in HOOK], t0=-0.8, t1=-0.08, top=360, size=92, lh=1.42)
a(type="sticker", text="غاز ملوش لون ولا ريحة", color="r", size=76, t0=-0.8, t1=-0.08, x=540, y=800, rot=-3, inDur=0.01)
a(type="top", t0=0)
a(type="hook", words=HOOK, t0=0, t1=7.65, top=260, size=92, lh=1.42)
a(type="sticker", text="غاز ملوش لون", color="r", size=92, t0=5.1, t1=7.65, x=560, y=760, rot=-3, slam=True); S.shake(5.1, 20)
a(type="sticker", text="ولا ريحة", color="n", size=92, t0=6.8, t1=7.65, x=560, y=960, rot=2, slam=True); S.shake(6.8, 14)
# sources
a(type="flags", x=540, y=640, t0=7.8, t1=15.45, items=[{"text": "منقد فحم", "t": 7.8}, {"text": "بوتاجاز شغال للدفا", "t": 9.4}, {"text": "دفاية غاز", "t": 11.5}])
a(type="sticker", text="في أوضة مقفولة", color="r", size=80, t0=13.0, t1=15.45, x=540, y=1060, rot=-2, slam=True); S.shake(13.0, 12)
a(type="title", html="أول أكسيد الكربون", size=80, t0=17.7, t1=22.05, x=540, y=640)
a(type="sticker", text="مش هتشمّه… ومش هتشوفه", color="", size=58, t0=19.4, t1=22.05, x=540, y=1000, rot=-2)
# symptoms
a(type="chips", x=560, y=600, t0=22.2, t1=27.95, items=[{"text": "صداع", "t": 23.5}, {"text": "دوخة", "t": 24.3}, {"text": "غثيان", "t": 25.3}])
a(type="sticker", text="زي دور برد عادي", color="n", size=76, t0=26.4, t1=27.95, x=560, y=1000, rot=-2)
a(type="sticker", text="ولو انت نايم…", color="", size=80, t0=28.1, t1=31.35, x=560, y=560, rot=-2)
a(type="sticker", text="ممكن متصحاش خالص", color="r", size=86, t0=29.6, t1=31.35, x=560, y=780, rot=2, slam=True)
a(type="flash", t0=29.6); S.shake(29.6, 22)
# CDC any charcoal
a(type="source", text="CDC", t0=31.9, t1=39.65)
a(type="title", html="أي فحم بيتحرق", size=72, t0=32.0, t1=39.65, x=540, y=420, color="#ffd84a")
a(type="chips", x=540, y=760, t0=35.6, t1=39.65, items=[{"text": "أحمر", "t": 35.8}, {"text": "رمادي", "t": 36.7}, {"text": "أسود", "t": 37.2}])
a(type="sticker", text="بيطلّع الغاز ده", color="r", size=82, t0=38.0, t1=39.65, x=540, y=1080, rot=-2, slam=True); S.shake(38.0, 12)
# right way
a(type="sticker", text="الصح ✓", color="g", size=104, t0=39.8, t1=49.35, x=540, y=400, rot=-3, slam=True); S.shake(39.8, 10)
a(type="list", x=540, y=740, t0=41.0, t1=49.35, items=[{"text": "الفحم مكانه برّه البيت", "t": 41.1},
  {"text": "مش في الأوضة ولا الصالة", "t": 43.1, "x": 1}, {"text": "متدفّيش بالبوتاجاز ولا الفرن", "t": 46.1, "x": 1}])
a(type="vig", t0=49.5, t1=57.25)
a(type="title", html="صداع ودوخة جنب نار؟ ⚠", size=62, t0=49.5, t1=57.25, x=540, y=400, color="#ffd84a")
a(type="flags", x=540, y=760, t0=53.0, t1=57.25, items=[{"text": "افتح الشبابيك", "t": 53.3}, {"text": "اطلع برّه فورًا", "t": 54.6}, {"text": "روح الطوارئ", "t": 56.0}])
a(type="sticker", text="لو تقدر…", color="", size=76, t0=57.4, t1=62.15, x=560, y=500, rot=-2)
a(type="sticker", text="ركّب جهاز إنذار CO", color="g", size=82, t0=58.6, t1=62.15, x=560, y=720, rot=2, slam=True); S.shake(58.6, 10)
a(type="sticker", text="جنب أوض النوم", color="n", size=76, t0=60.8, t1=62.15, x=560, y=920, rot=-2)
S.panels(16, [(0, 1), (3.98, 2), (7.84, 3), (9.46, 4), (11.5, 5), (15.66, 2), (22.2, 6), (26.4, 7), (28.18, 1), (34.24, 8), (39.8, 9), (46.1, 4), (49.56, 6), (53.34, 10), (54.66, 11), (58.62, 12)], end_k=12, end_t=62.3)
S.outro(6, 62.3, "معمل امتياز…<br>عايزك تصحى بكرة بخير", 63.7, "شاركه قبل ليلة الشتا الجاية", 65.6)
S.save()
