import re
from s3 import V, norm
v = V(20, 'casefile'); a = v.at
te = a('معمل')
def pol(t, t1, img, x, y, w, h, rot=0, flash=True):
    v.b('pol', t, t1=t1, img=img, x=x, y=y, w=w, h=h, rot=rot)
    if flash: v.b('flash', t, d=0.25, a=0.8); v.s(t, 'camera_shutter', gain=0.9)
    v.s(t + 0.25, 'pin_tap', gain=0.8); v.b('thump', t + 0.25, a=6)
def card(t, t1, text, x=None, y=0, fs=56, cls='', rot=0, cx=None, frm=160, maxw=900):
    d = dict(t1=t1, text=text, y=y, fs=fs, cls=cls, rot=rot, maxw=maxw)
    d['x'] = x if x is not None else 0
    if cx is not None: d['cx'] = cx
    d['from'] = frm
    v.b('card', t, **d); v.s(t, 'paper_slide', gain=0.5); v.s(t + 0.2, 'pin_tap', gain=0.6)
def string(t, t1, p0, p1, sag=40):
    v.b('str', t, t1=t1, pts=[p0, p1], sag=sag); v.s(t + 0.38, 'string_twang', gain=0.7)
def stamp(t, t1, text, y, cx=540, fs=150, rot=-6, cls=''):
    v.b('stamp', t, t1=t1, text=text, y=y, cx=cx, fs=fs, rot=rot, cls=cls); v.s(t, 'big_stamp', gain=0.95); v.b('thump', t, a=12)
def marker(t, t1, d, dd=0.45, c='#DD352A'):
    v.b('mk', t, t1=t1, d=d, dd=dd, c=c); v.s(t, 'suspense_pluck', gain=0.5)
def zoom(t, z0, z1, d): v.b('zoom', t, z0=z0, z1=z1, d=d)
# typewriter: key clicks follow every typed word, bell at each line end
for i, (w, t, li) in enumerate(v.W):
    n = min(max(len(norm(w)) // 2, 1), 3)
    for k in range(n): v.s(t + 0.02 + k * 0.07, 'type_key', i=(i * 3 + k) % 6, gain=0.22)
    if i + 1 == len(v.W) or v.W[i + 1][2] != li: v.s(t + 0.25, 'type_bell', gain=0.28)
# ── S1 hook: evidence #1 the open remote / #2 the battery ──
S1E = a('البطارية') - 0.4
v.s(0.0, 'flash_charge', gain=0.5)
pol(0.12, S1E, '20-00', 80, 150, 500, 600, rot=-4)
zoom(0, 1.0, 1.03, S1E)
tb = a('بطارية')
pol(tb, S1E, '20-01', 600, 360, 380, 470, rot=5)
string(tb + 0.3, S1E, [330, 175], [790, 385])
card(a('وبيلعب'), S1E, 'بيلعب عادي', cx=290, y=990, fs=56, rot=-3)
card(a('ومفيش'), S1E, 'مفيش عليه أي حاجة', cx=770, y=990, fs=48, rot=2, frm=-160)
string(a('ومفيش') + 0.25, S1E, [290, 995], [770, 995], sag=30)
stamp(a('أخطر'), S1E, 'من أخطر الحاجات', 1190, fs=150, rot=-5)
# ── S2 the case folder: battery stuck in the esophagus → chemical burn ──
t2 = a('البطارية')
S3E = a('والطفل') - 0.4
v.s(t2 - 0.3, 'folder_slap', gain=0.9); v.b('thump', t2 + 0.05, a=8)
tm = a('المريء…')
v.b('fold', t2 - 0.35, t1=S3E, x=150, y=200, w=780, h=1040, tab='ملف القضية', open=t2 + 0.35, stuck=tm + 0.1,
    burn=[[0, 0], [a('حرق') - 0.05, 0], [a('كيماوي.') + 0.5, 70], [a('الحرق') , 90], [a('ساعتين') + 1.2, 150]], clock=a('ساعتين') - 0.1,
    labels=[[tm + 0.15, '← المريء', 400, 260, 46], [a('حرق'), 'حرق كيماوي', 410, 470, 52, '#DD352A']])
v.s(t2 + 0.35, 'paper_slide', gain=0.7); v.s(tm + 0.1, 'suspense_pluck', gain=0.8)
v.s(a('حرق'), 'big_stamp', gain=0.5)
# poison center: dangerous in only two hours
v.b('src', a('وحسب'), t1=a('الصح:') - 0.1, text='Poison.org · National Capital Poison Center')
card(a('المركز'), a('الحرق') - 0.1, 'المركز القومي للسموم – أمريكا', cx=540, y=1290, fs=48, cls='nv')
tc = a('ساعتين')
v.s(tc - 0.1, 'suspense_pluck', gain=0.8)
stamp(tc, S3E, 'ساعتين بس', 1040, fs=150, rot=-4)
# ── S4 no symptoms at first: the kid vs the X-ray ──
t4 = a('والطفل')
S4E = a('عشان', after=21) - 0.4
pol(t4, S4E, '20-00', 70, 220, 440, 560, rot=-3)
pol(a('ميبانش'), S4E, '20-04', 570, 240, 440, 560, rot=3)
string(a('ميبانش') + 0.3, S4E, [290, 245], [790, 265])
card(a('أعراض'), S4E, 'ميبانش عليه أي أعراض', cx=540, y=1000, fs=58, rot=-2)
marker(a('الأول.'), S4E, 'M600 520 C600 380 980 380 980 520 C980 660 600 660 600 520', dd=0.5)
# ── S5 the big mistake: «waiting for it to pass» ──
t5 = a('عشان', after=21)
S5E = a('الصح:') - 0.4
stamp(a('الغلط'), S5E, 'الغلط الكبير', 340, fs=170, rot=-5)
card(a('«نستنى'), S5E, '«نستنى لما تنزل لوحدها»', cx=540, y=720, fs=64, rot=1)
marker(a('لوحدها».'), S5E, 'M180 690 L900 860 M900 690 L180 860', dd=0.35)
# ── S6 «الصح:» ──
t6 = a('الصح:')
stamp(t6, a('متستناش') - 0.45, 'الصح', 600, fs=260, rot=-4, cls='nv')
# ── S7 don't wait: ER now, even if only suspected; don't make him vomit ──
t7 = a('متستناش')
S7E = a('لو', after=33.5) - 0.4
v.s(t7 - 0.5, 'flash_charge', gain=0.5)
pol(t7 - 0.1, S7E, '20-03', 170, 170, 740, 700, rot=-2)
stamp(a('روح'), S7E, 'عاجل: الطوارئ فورًا', 1010, fs=140, rot=-4)
card(a('حتى'), a('ومتخلّيهوش') - 0.1, 'حتى لو بس شاكك إنه بلعها', cx=540, y=1250, fs=54, rot=1)
card(a('ومتخلّيهوش'), S7E, 'متخلّيهوش يرجّع', cx=540, y=1250, fs=60, rot=-1, cls='red', frm=-160)
v.b('src', t6, t1=te - 0.1, text='AAP · HealthyChildren.org')
# ── S8 bring the battery pack ──
t8 = a('لو', after=33.5)
S8E = a('وفي') - 0.4
pol(t8, S8E, '20-01', 80, 200, 460, 560, rot=-3)
card(a('خد'), S8E, 'خد علبة البطارية', x=580, y=300, fs=46, rot=2, frm=-160)
string(a('خد') + 0.3, S8E, [310, 225], [800, 310])
card(a('أو'), S8E, 'أو بطارية شبهها', x=580, y=560, fs=46, rot=-2, frm=-160)
string(a('أو') + 0.3, S8E, [470, 560], [800, 570])
card(a('عشان', after=37), S8E, 'عشان يعرفوا نوعها ومقاسها', cx=540, y=960, fs=58, rot=-1)
# ── S9 at home: close every battery cover ──
t9 = a('وفي')
S9E = a('والبطاريات') - 0.4
pol(t9, S9E, '20-05', 190, 160, 700, 620, rot=2)
card(a('الريموت،'), S9E, 'الريموت', x=70, y=980, fs=48, rot=-4)
card(a('والميزان،'), S9E, 'الميزان', cx=470, y=1010, fs=48, rot=2)
card(a('ولعب'), S9E, 'لعب الأطفال', x=640, y=980, fs=48, rot=-2, frm=-160)
string(a('والميزان،') + 0.2, S9E, [170, 985], [470, 1015], sag=25)
string(a('ولعب') + 0.2, S9E, [470, 1015], [810, 985], sag=25)
stamp(a('اتأكد'), S9E, 'الغطا مقفول كويس', 1190, fs=130, rot=-3, cls='nv')
# ── S10 store batteries up high ──
t10 = a('والبطاريات')
S10E = te - 0.4
card(t10, S10E, 'البطاريات الجديدة والقديمة', cx=540, y=260, fs=60, rot=-1)
marker(a('فوق،'), S10E, 'M540 1060 V560 M430 670 L540 560 L650 670', dd=0.4)
stamp(a('فوق،'), S10E, 'فوق', 620, cx=800, fs=170, rot=6)
card(a('وبعيد'), S10E, 'بعيد عن إيد الأطفال', cx=540, y=1110, fs=62, rot=1, cls='red')
# ── end: the case is closed ──
v.b('nocap', te, t1=v.dur)
v.b('end', te - 0.05, logo=a('امتياز…'), title='معمل امتياز', title2='عشان أطفالنا أغلى حاجة', closed='القضية اتقفلت',
    title_t=a('امتياز…') + 0.3, title2_t=a('عشان', after=51), closed_t=a('حاجة.', after=52))
v.s(te - 0.05, 'folder_slap', gain=1.0); v.s(a('امتياز…'), 'big_stamp', gain=1.0); v.s(a('حاجة.', after=52), 'big_stamp', gain=0.9)
v.s(a('امتياز…') + 0.3, 'type_bell', gain=0.4)
card(a('شارك'), v.dur, 'شارك الفيديو مع كل أم وأب', cx=540, y=1470, fs=52, cls='nv')
v.spec_kw = None
v.captions(maxw=4, maxc=24)
KW = ['أخطر', 'حرق', 'كيماوي.', 'خطير', 'ساعتين', 'الغلط', 'متستناش', 'الطوارئ', 'فورًا،', 'ومتخلّيهوش', 'مقفول']
import json
v.save()
p = v.__class__.__module__
from s3 import ROOT
f = ROOT / 'html/v20.json'; d = json.load(open(f)); d['kw'] = KW; json.dump(d, open(f, 'w'), ensure_ascii=False)
