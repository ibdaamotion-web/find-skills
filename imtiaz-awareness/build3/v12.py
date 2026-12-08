from s3 import V
v = V(12, 'comic'); a = v.at
P = [0, a('الحركة'), a('لأنك'), a('الصح'), a('لو', after=29), a('لسه'), a('ولو', after=45), a('ولو', after=49.5), a('ولو', after=56), a('معمل')]
for i in range(len(P) - 1):
    v.b('page', P[i], t1=P[i + 1] if i < len(P) - 2 else P[i + 1], n=i)
    if i: v.s(P[i] - 0.5, 'page_turn', gain=0.9)
v.s(0.0, 'page_turn', gain=0.7)
def panel(t, x, y, w, h, img=None, frm='r', rot=0, sw=True, **kw):
    v.b('panel', t, x=x, y=y, w=w, h=h, img=img, **({'from': frm}), rot=rot, **kw)
    if sw: v.s(t, 'comic_swish', up=frm in 'tb', gain=0.6)
def word(t, text, x, y, fs=120, cls='', burst=None, bcol='#fff', rot=0, shake=0.5, t1=None, snd='comic_pow', g=0.7):
    d = dict(text=text, x=x, y=y, fs=fs, cls=cls, rot=rot, shake=shake)
    if burst: d.update(burst=burst, bcol=bcol)
    if t1: d['t1'] = t1
    v.b('word', t, **d)
    if snd: v.s(t, snd, gain=g)
def nb(t, text, x, y, fs=62, cls='', rot=0, t1=None, **kw):
    d = dict(text=text, x=x, y=y, fs=fs, cls=cls, rot=rot, **kw)
    if t1: d['t1'] = t1
    v.b('nb', t, **d); v.s(t, 'bubble_pop', p=0.8, gain=0.45)
def stamp(t, x, y, ok=False, rot=-12):
    v.b('stamp', t, x=x, y=y, ok=ok, rot=rot); v.s(t, 'mag_slam', gain=0.5)
def count(t, text, x, y, t1=None, cls=''):
    d = dict(text=text, x=x, y=y, cls=cls)
    if t1: d['t1'] = t1
    v.b('count', t, **d); v.s(t, 'bubble_pop', p=1.5, gain=0.6)
# P1 hook
nb(0.05, 'غلط بنعمله كلنا', 600, 50, fs=54, cls='red', rot=-2, t1=P[1])
panel(0.0, 40, 150, 1000, 600, '12-00', 'r', -1, zoom=[1.05, 1.2], t1=P[1])
panel(a('بتدخّله'), 60, 790, 960, 540, '12-01', 'l', 1, zoom=[1.1, 1.3], t1=P[1])
v.b('arrow', a('يزقّه'), x=700, y=700, rot=118, len=300, t1=P[1]); v.s(a('يزقّه'), 'comic_swish', up=False, gain=0.8)
word(a('لجوه'), 'لجوه!', 90, 1110, fs=130, cls='red', burst=[460, 250], rot=-6, t1=P[1])
v.b('tail', 0, x=700, flip=0)
# P2 term + who warns
panel(P[1], 40, 150, 1000, 620, '12-01', 't', 0, zoom=[1.35, 1.55], pan=-40, sw=False)
nb(a('الكنس'), 'الكنس الأعمى بالصباع', 110, 810, fs=84, cls='navy', rot=-1.5)
stamp(a('بالصباع'), 780, 300)
nb(a('والخدمة'), 'NHS · الخدمة الصحية البريطانية', 90, 975, fs=52, cls='white', rot=1)
nb(a('والصليب'), 'British Red Cross · الصليب الأحمر', 90, 1095, fs=52, cls='white', rot=-1)
word(a('بيحذّروا'), 'بيحذّروا!', 600, 1200, fs=96, cls='red', burst=[400, 190], rot=-5)
v.b('tail', P[1], x=300, flip=1)
v.b('src', a('والخدمة') + 0.2, t1=P[2] - 0.3, text='NHS · British Red Cross')
# P3 why: throat cross-section
nb(P[2], 'ليه غلط؟', 760, 60, fs=56, rot=2)
panel(P[2], 40, 150, 1000, 700, None, 'r', 0, svg='throat', finger=P[2] + 0.1, push=a('فبتدفعها'), scratch=a('تجرح'), swell=a('فيورم'))
v.s(P[2] + 0.1, 'comic_swish', up=False, gain=0.5); v.s(a('فبتدفعها'), 'comic_swish', up=False, gain=0.7)
nb(a('مجرى'), 'مجرى النَفَس', 400, 890, fs=66, cls='navy')
word(a('الزور'), 'آه!', 760, 260, fs=120, cls='red', burst=[300, 220], rot=8, shake=0.6)
word(a('ويقفل'), 'بيقفل!', 120, 1040, fs=110, cls='red', burst=[420, 220], rot=-6, shake=0.7)
v.b('tail', P[2], x=760, flip=0)
v.b('src', P[2] + 0.3, t1=P[3] - 0.3, text='NHS')
# P4 THE RIGHT WAY + cough
word(P[3] + 0.02, 'الصح!', 260, 330, fs=210, cls='white', burst=[760, 460], bcol='#262A5C', shake=1.0, snd='comic_pow', g=1.0)
tl = a('لو', after=24)
panel(tl, 40, 640, 1000, 640, '12-00', 'b', 1, zoom=[1.15, 1.3])
count(tl, '1', 880, 570)
word(a('بيكح'), 'كُح!', 660, 720, fs=110, burst=[290, 200], rot=-8, shake=0.3, snd='choke_cough', g=0.9)
word(a('يكح', after=25.5), 'كُح!', 120, 900, fs=110, burst=[290, 200], rot=9, shake=0.3, snd='choke_cough', g=0.8)
nb(a('الكحة'), 'الكحة أقوى من أي صباع', 100, 1150, fs=76, cls='navy', rot=-2); v.s(a('الكحة'), 'tada_spark', gain=0.35)
v.b('tail', P[3], x=420, flip=1)
v.b('nocap', P[3], t1=tl - 0.05)
# P5 back blows
panel(P[5 - 1 + 1] if False else a('لو', after=29), 40, 150, 1000, 800, '12-00', 'r', 0, zoom=[1.5, 1.7], sw=False)
count(P[4] + 0.0 if False else a('لو', after=29), '2', 880, 60)
word(a('قادر'), 'صمت…', 400, 980, fs=110, cls='white', burst=[380, 200], bcol='#262A5C', rot=-3, shake=0, snd='silence_suck', g=0.9, t1=a('وطّيه'))
panel(a('وطّيه'), 40, 150, 1000, 800, '12-02', 'l', -1, zoom=[1.05, 1.2])
blows = [a('واضرب'), a('واضرب') + 0.62, a('واضرب') + 1.24, a('واضرب') + 1.86, a('واضرب') + 2.48]
pos = [(640, 280), (130, 380), (620, 520), (150, 640), (590, 760)]
for i, tb in enumerate(blows):
    nxt = blows[i + 1] if i < 4 else a('خمس')
    word(tb, 'طَق!', pos[i][0], pos[i][1], fs=104, burst=[300, 210], bcol='#ffe14d', rot=(-8 if i % 2 else 7), shake=0.5, t1=nxt, snd=None)
    v.s(tb, 'back_blow', i=i, gain=1.0)
    count(tb, str(i + 1), 60, 1000, t1=nxt, cls='rep')
v.b('count', a('خمس'), x=60, y=1000, text='×5', cls='rep'); v.s(a('خمس'), 'comic_pow', gain=0.5)
v.b('tail', a('لو', after=29), x=650, flip=0)
v.b('src', a('لو', after=29) + 0.3, t1=P[5] - 0.3, text='NHS · British Red Cross')
# P6 abdominal thrusts
panel(P[5], 40, 150, 1000, 820, '12-03', 'r', 1, zoom=[1.05, 1.18])
count(P[5], '3', 880, 60)
nb(a('قبضتك'), 'بين السُرّة وآخر الضلوع', 90, 1000, fs=58, cls='navy', rot=-1)
v.b('arrow', a('واسحب'), x=560, y=900, rot=-62, len=260, t1=P[6]); v.s(a('واسحب'), 'comic_swish', up=True, gain=0.8)
th = [a('واسحب') + k * 0.7 for k in range(5)]
pos = [(650, 250), (140, 330), (640, 450), (150, 540), (600, 640)]
for i, tb in enumerate(th):
    nxt = th[i + 1] if i < 4 else a('مرات')
    word(tb, 'هوب!', pos[i][0], pos[i][1], fs=96, cls='white', burst=[280, 190], bcol='#DD352A', rot=(6 if i % 2 else -7), shake=0.35, t1=nxt, snd=None)
    v.s(tb, 'comic_swish', up=True, gain=0.85); v.s(tb + 0.05, 'back_blow', i=4 - i, gain=0.45)
    count(tb, str(i + 1), 60, 1140, t1=nxt, cls='rep')
v.b('count', a('مرات'), x=60, y=1140, text='×5', cls='rep'); v.s(a('مرات'), 'comic_pow', gain=0.5)
v.b('tail', P[5], x=300, flip=1)
v.b('src', P[5] + 0.3, t1=P[6] - 0.3, text='NHS')
# P7 only if you can see it
panel(P[6], 40, 150, 1000, 800, '12-01', 'l', -1, zoom=[1.2, 1.35], pan=30)
nb(a('ظهرت'), 'شايفها قدامك؟', 600, 1000, fs=64, rot=2)
stamp(a('ساعتها'), 790, 300, ok=True, rot=10)
word(a('تطلّعها'), 'ساعتها بس!', 90, 1150, fs=100, cls='', burst=[480, 220], bcol='#fff', rot=-4, shake=0.3, snd='tada_spark', g=0.9)
v.b('tail', P[6], x=700, flip=0)
# P8 call ambulance
panel(P[7], 40, 150, 1000, 560, None, 't', 0, svg='phone')
word(a('مخلصتش'), 'لسه؟!', 90, 200, fs=110, cls='red', burst=[330, 200], rot=-6, shake=0.4)
nb(a('اتصل'), 'اتصل بالإسعاف 123', 230, 750, fs=72, cls='red', rot=-1.5)
panel(a('وكمّل'), 40, 900, 470, 420, '12-02', 'r', -2, zoom=[1.1, 1.2])
panel(a('وضغطات'), 570, 900, 470, 420, '12-03', 'l', 2, zoom=[1.1, 1.2])
word(a('وضغطات') + 0.3, '+', 480, 1010, fs=150, cls='white', burst=[170, 170], bcol='#DD352A', shake=0.3, g=0.5)
v.b('tail', P[7], x=500, flip=1)
v.b('src', P[7] + 0.3, t1=P[8] - 0.3, text='NHS')
# P9 baby
panel(P[8], 40, 150, 1000, 840, '12-04', 'b', 0, zoom=[1.05, 1.2])
nb(a('رضيع'), 'رضيع تحت سنة', 580, 60, fs=60, cls='navy', rot=-2)
count(P[8], '4', 60, 50)
for k, tb in enumerate([a('واضرب', after=59), a('واضرب', after=59) + 0.55, a('واضرب', after=59) + 1.1]):
    v.s(tb, 'back_blow', i=k + 1, gain=0.55)
stamp(a('ومتضغطش'), 420, 600)
nb(a('ومتضغطش'), 'متضغطش على بطنه', 90, 1040, fs=66, cls='red', rot=-1)
word(a('أبدًا'), 'أبدًا!', 650, 1150, fs=110, cls='red', burst=[330, 210], rot=6, shake=0.7)
v.b('tail', P[8], x=350, flip=0)
v.b('src', P[8] + 0.3, t1=P[9] - 0.3, text='NHS · British Red Cross')
# END back cover
te = P[9]; v.b('nocap', te - 0.05, t1=v.dur)
v.b('end', te, pow=te + 0.45, title='معمل امتياز… معاك في كل نَفَس', share='احفظ الفيديو… الثواني دي بتفرق', title_t=a('امتياز'), share_t=a('احفظ'))
v.s(te - 0.1, 'mag_slam', gain=1.0); v.s(te + 0.45, 'comic_pow', gain=1.0); v.s(a('احفظ'), 'bubble_pop', p=0.7, gain=0.6)
caps = v.captions(maxw=4, maxc=24)
for k, c in enumerate(caps):
    t0 = c['w'][0][1]
    if t0 < te - 0.1: v.s(t0 - 0.04, 'bubble_pop', p=[1.0, 1.25, 0.9][k % 3], gain=0.22)
v.save()
