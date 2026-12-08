"""V13 — snake bite: movie myths. Theme hud."""
from s4 import S4
S = S4(13, theme="hud"); a = S.add; END = S.END
S.caps()
HOOK = [["اللي", 0.0], ["بنشوفه", 0.48], "/", ["في", 0.96], ["الأفلام", 1.02, 1], "/", ["لما", 1.4], ["تعبان", 1.66, 1], ["يلدغ", 2.17], ["حد…", 2.52]]
a(type="bg", src="13-00b", t0=-0.8, cut=True, zoom=[1.0, 1.02], dark=0.72)
a(type="series", text="غلط بنعمله كلنا", t0=-0.8, t1=-0.08, x=540, y=300, inDur=0.01)
a(type="hook", words=[[w[0], -0.8] + w[2:] if w != "/" else w for w in HOOK], t0=-0.8, t1=-0.08, top=360, size=92, lh=1.42)
a(type="sticker", text="متعملوش!", color="r", size=110, t0=-0.8, t1=-0.08, x=540, y=900, rot=-3, inDur=0.01)
a(type="top", t0=0)
a(type="bg", src="13-00a", t0=0, cut=True, zoom=[1.03, 1.2], punch=True)
a(type="hook", words=HOOK, t0=0, t1=7.6, top=260, size=92, lh=1.42)
a(type="source", text="منظمة الصحة العالمية", t0=4.68, t1=7.6)
a(type="sticker", text="متعملوش!", color="r", size=120, t0=6.24, t1=7.6, x=560, y=820, rot=-3, slam=True)
a(type="flash", t0=6.24); S.shake(6.24, 24)
# three myths
a(type="bg", src="13-01a", t0=7.76, tr="split", zoom=[1.04, 1.16], dark=0.6, blur=3)
a(type="list", x=540, y=640, t0=7.76, t1=17.9, items=[{"text": "تجرح مكان اللدغة", "t": 7.76, "x": 1},
  {"text": "تشفط السم بالبُق", "t": 9.36, "x": 1}, {"text": "تربط برباط مشدود", "t": 10.72, "x": 1}])
a(type="sticker", text="ملهاش فايدة… أو خطيرة", color="r", size=70, t0=15.46, t1=17.9, x=540, y=1020, rot=-2, slam=True); S.shake(15.46, 14)
# why
a(type="bg", src="13-02a", t0=18.04, tr="blinds", zoom=[1.04, 1.14], dark=0.65)
a(type="sticker", text="الجرح = نزيف والتهاب", color="", size=70, t0=18.04, t1=25.85, x=560, y=480, rot=-2)
a(type="sticker", text="الشفط مبيطلّعش السم", color="n", size=70, t0=20.66, t1=25.85, x=560, y=680, rot=2)
a(type="sticker", text="الرباط بيأذي الرجل", color="r", size=72, t0=22.68, t1=25.85, x=560, y=880, rot=-2, slam=True); S.shake(22.68, 12)
# right way
a(type="bg", src="13-02b", t0=25.98, tr="split", zoom=[1.04, 1.16], dark=0.65)
a(type="sticker", text="الصح ✓", color="g", size=104, t0=25.98, t1=30.9, x=560, y=430, rot=-3, slam=True); S.shake(25.98, 10)
a(type="chips", x=560, y=800, t0=27.0, t1=30.9, items=[{"text": "اهدى", "t": 27.14}, {"text": "هدّي المصاب", "t": 28.14}, {"text": "ميتحرّكش", "t": 29.22}])
a(type="bg", src="13-03a", t0=31.02, tr="push", zoom=[1.04, 1.14], dark=0.6, blur=3)
a(type="steps", x=540, y=600, t0=31.02, t1=40.15, items=[{"n": "1", "text": "ثبّت الرجل كأنها متجبّسة", "t": 31.02},
  {"n": "2", "text": "اقلع الخاتم والساعة", "t": 35.08}, {"n": "3", "text": "قبل ما المكان يورم", "t": 38.68}])
# hospital
a(type="bg", src="13-04a", t0=40.3, tr="split", zoom=[1.04, 1.14], dark=0.6)
a(type="sticker", text="أقرب مستشفى فورًا", color="r", size=82, t0=40.3, t1=47.6, x=560, y=480, rot=-2, slam=True); S.shake(40.3, 14)
a(type="sticker", text="العلاج الحقيقي: المصل المضاد", color="g", size=64, t0=42.54, t1=47.6, x=560, y=700, rot=2)
a(type="sticker", text="ومش موجود غير هناك", color="", size=70, t0=45.76, t1=47.6, x=560, y=900, rot=-2)
# stat
a(type="bg", src="13-05a", t0=47.78, tr="blinds", zoom=[1.04, 1.14], dark=0.5, blur=5)
a(type="counter", from_=0, to=5000000, size=150, t0=48.2, c0=49.04, cdur=1.4, t1=53.7, sub="إنسان بيتلدغوا كل سنة", x=540, y=780)
a(type="source", text="منظمة الصحة العالمية", t0=48.2, t1=53.7)
a(type="bg", src="13-05b", t0=53.86, tr="split", zoom=[1.04, 1.12], dark=0.4, blur=5)
a(type="endlogo", t0=53.86, t1=END, x=540, y=620)
a(type="title", html="معمل امتياز…<br>بيهتم بيك في أي مكان", size=62, t0=55.06, t1=END, x=540, y=930)
a(type="share", text="شاركه مع اللي بيشتغل في الأرض", t0=56.96, t1=END, x=540, y=1130)
S.contact(53.86)
S.save()
