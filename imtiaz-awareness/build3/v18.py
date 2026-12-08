from s3 import V
v = V(18, 'split'); a = v.at
te = a('معمل')
DIV = []
def move(t, x, d=0.45, snd=True):
    prev = DIV[-1][1] if DIV else 0
    DIV.append([round(t, 3), prev]); DIV.append([round(t + d, 3), x])
    if snd: v.s(t, 'divider_swoosh', dirn=1 if x > prev else -1, gain=0.8)
def tag(side, t, t1, text, mode, y=600, fs=64):
    v.b('tag', t, t1=t1, side=side, text=text, mode=mode, y=y, fs=fs)
    v.s(t, 'wrong_buzz' if mode == 'x' else 'right_ting', gain=0.75 if mode == 'x' else 0.8)
# ── hook: cork pop cold-open, then the instinct «شدّها بسرعة!» ──
DIV.append([0, 0])
v.b('pimg', 0, t1=0.95, side='R', img='18-01', wipe=0.01, z0=1.0, z1=1.18, punch=0.12)
v.s(0.1, 'cork_pop', gain=1.0); v.s(0.16, 'gush', d=0.6, gain=0.8)
v.b('flash', 0.12, d=0.25, a=0.7); v.b('shake', 0.12, d=0.35, a=16)
v.b('pimg', 0.85, t1=a('الحاجة') - 0.1, side='R', img='18-00', wipe=0.35, z0=1.02, z1=1.14)
v.s(0.85, 'divider_swoosh', dirn=-1, gain=0.6)
tag('R', a('«شدّها'), a('بالظبط') - 0.05, '«شدّها بسرعة!»', 'x', y=640, fs=82)
v.b('shake', a('«شدّها'), d=0.3, a=10)
t_wr = a('الغلط.')
v.b('big', t_wr - 0.1, t1=a('الحاجة') - 0.15, side='R', mode='x', y=560); v.s(t_wr - 0.1, 'wrong_buzz', gain=1.0); v.b('shake', t_wr - 0.1, d=0.3, a=14)
v.b('head', t_wr - 0.1, t1=te, side='R', text='الغلط', mode='x')
# ── the cork: L = splinter seals the wound / R = cork pulled, water gushes ──
t1 = a('الحاجة')
move(t1 - 0.3, 540)
v.b('head', t1 - 0.2, t1=te, side='L', text='الصح', mode='v')
v.b('pimg', t1 - 0.3, t1=a('ولو', after=21) - 0.1, side='R', img='18-01', wipe=0.4, z0=1.05, z1=1.12, punch=a('الإزازة.') + 0.2)
armL = v.b('art', t1, t1=a('ولو', after=21) + 0.2, side='L', type='arm', y=760, seal=a('سادّة'), seal_end=a('حسب') - 0.1, lvl=[[0, 0.12]])
tag('L', a('سادّة'), a('حسب') - 0.1, 'سادّة الجرح', 'v', y=560, fs=66)
v.s(a('سادّة'), 'soft_pulse', gain=0.6)
tp = a('الإزازة.') + 0.2
v.s(tp, 'cork_pop', gain=0.9); v.s(tp + 0.06, 'gush', d=0.6, gain=0.7); v.b('flash', tp, d=0.2, a=0.35)
# ── British Red Cross: don't pull it — it helps seal and stop the blood ──
t2 = a('حسب')
move(t2 - 0.2, 760)
v.b('src', t2, t1=a('الصح:') - 0.1, text='British Red Cross')
tag('L', a('متشدّهاش…'), a('ولو', after=21) - 0.05, 'متشدّهاش', 'v', y=560, fs=74)
v.s(a('تسدّ'), 'soft_pulse', gain=0.6); v.s(a('وتوقّف'), 'soft_pulse', gain=0.5)
armL['vmark'] = a('وتوقّف')
# ── if you pull it: bleeding increases ──
t3 = a('ولو', after=21)
move(t3 - 0.2, 180)
v.b('pimg', t3 - 0.2, t1=a('الصح:') - 0.1, side='R', img='18-00', wipe=0.3, z0=1.1, z1=1.2)
tp3 = a('شديتها…')
v.b('art', t3 - 0.1, t1=a('الصح:') - 0.05, side='R', type='arm', y=760, pull=tp3 + 0.05,
    lvl=[[0, 0.12], [tp3 + 0.2, 0.12], [a('يزيد'), 0.8], [a('جامد.') + 0.3, 1.0]])
v.s(tp3 + 0.05, 'cork_pop', gain=0.9); v.s(tp3 + 0.15, 'gush', d=0.8, gain=0.6); v.b('shake', tp3 + 0.05, d=0.3, a=10)
tag('R', a('النزيف'), a('الصح:') - 0.05, 'النزيف يزيد جامد', 'x', y=560, fs=70)
# ── «الصح:» full navy ──
t4 = a('الصح:')
move(t4 - 0.25, 1080)
v.b('big', t4, t1=a('سيبها') - 0.25, side='L', mode='v', y=560); v.s(t4, 'right_ting', gain=1.0)
v.b('cm', t4 - 0.25, mode='v')
# ── leave it / don't press on it (split) ──
t5 = a('سيبها')
move(t5 - 0.2, 540)
v.b('pimg', t5 - 0.3, t1=a('اضغط') - 0.1, side='R', img='18-00', wipe=0.3, z0=1.1, z1=1.16)
v.b('art', t5 - 0.15, t1=a('اضغط') + 0.3, side='L', type='arm', y=760, vmark=t5 + 0.2, lvl=[[0, 0.12]])
tag('L', t5, a('اضغط') + 0.3, 'سيبها مكانها', 'v', y=560, fs=66)
tp5 = a('ومتضغطش')
v.b('art', t5 - 0.15, t1=a('اضغط') - 0.05, side='R', type='arm', y=760, press=tp5 + 0.25, xmark=tp5 + 0.5, xpos=[160, 150],
    lvl=[[0, 0.12], [tp5 + 0.3, 0.12], [tp5 + 0.9, 0.55]])
tag('R', tp5, a('اضغط') - 0.05, 'متضغطش عليها', 'x', y=560, fs=66)
v.s(tp5 + 0.25, 'soft_pulse', gain=0.5)
# ── press around, both sides ──
t6 = a('اضغط')
move(t6 + 0.05, 1080)
v.b('pimg', t6, t1=a('حط') - 0.1, side='L', img='18-02', wipe=0.4, z0=1.04, z1=1.12)
r1, r2 = a('حوالين'), a('الناحيتين…')
v.b('art', t6 + 0.3, t1=a('واتصل') - 0.05, side='L', type='arm', y=760, rings=[r1, r2], rings_end=a('حط') - 0.1, xmark=a('مش', after=31) + 0.05, xmark_end=a('حط') - 0.1, xpos=[360, 130],
    pads=[a('شاش') + 0.05, a('ناحية…')], wrap=a('تثبتها،'), soak=a('غرّق'), layer2=a('شاش', after=41.5), lvl=[[0, 0.12], [r1 + 0.4, 0.06]])
tag('L', t6 + 0.3, a('مش', after=31) - 0.05, 'اضغط حوالين الجرح', 'v', y=560, fs=66)
v.s(r1 - 0.05, 'soft_pulse', gain=0.8); v.s(r1 + 0.85, 'soft_pulse', gain=0.6); v.s(r2 - 0.05, 'soft_pulse', gain=0.8); v.s(r2 + 0.85, 'soft_pulse', gain=0.6)
tag('L', a('مش', after=31), a('حط') - 0.05, 'مش عليها هي', 'x', y=560, fs=66)
# ── gauze around it from every side, to fix it ──
t7 = a('حط')
v.b('pimg', t7, t1=a('ولو', after=38) - 0.1, side='L', img='18-03', wipe=0.4, z0=1.04, z1=1.12)
tag('L', a('شاش'), a('عشان') - 0.05, 'شاش نضيف من كل ناحية', 'v', y=560, fs=62)
v.s(a('شاش') + 0.05, 'gauze_wrap', d=0.5, gain=0.7); v.s(a('ناحية…'), 'gauze_wrap', d=0.5, gain=0.7)
tag('L', a('عشان'), a('ولو', after=38) - 0.05, 'ثبّتها… متتحركش', 'v', y=560, fs=66)
v.s(a('تثبتها،'), 'gauze_wrap', d=1.1, gain=0.8); v.s(a('ومتتحركش.') + 0.1, 'tape_rip', gain=0.8)
# ── soaked: don't remove it / add another layer (split) ──
t8 = a('ولو', after=38)
tag('L', t8 + 0.1, a('متشيلوش،') - 0.25, 'الدم غرّق الشاش؟', 'v', y=560, fs=64)
v.s(a('غرّق'), 'gush', d=0.5, gain=0.35)
tm = a('متشيلوش،')
move(tm - 0.3, 540)
v.b('pimg', tm - 0.3, t1=a('واتصل') - 0.1, side='R', img='18-03', wipe=0.3, z0=1.1, z1=1.16)
v.b('art', tm - 0.25, t1=a('واتصل') - 0.05, side='R', type='arm', y=760, pads=[0.1, 0.2], wrap=0.3, soak=0.4, peel=tm + 0.25, xmark=tm + 0.55, xpos=[160, 150],
    lvl=[[0, 0.3], [tm + 0.4, 0.3], [tm + 1.0, 0.8]])
tag('R', tm, a('واتصل') - 0.05, 'متشيلوش', 'x', y=560, fs=74)
tag('L', a('حط', after=41), a('واتصل') - 0.05, 'حط فوقه شاش تاني', 'v', y=560, fs=62)
v.s(a('شاش', after=41.5), 'gauze_wrap', d=0.7, gain=0.8)
# ── call the ambulance ──
t9 = a('واتصل')
move(t9 - 0.2, 1080)
v.b('pimg', t9 - 0.1, t1=a('وفي') - 0.1, side='L', img='18-04', wipe=0.4, z0=1.04, z1=1.12)
tb = a('بالإسعاف')
v.b('art', t9, t1=a('وفي') - 0.05, side='L', type='phone', y=740, digits='123', dial=[tb, tb + 0.2, tb + 0.4], call=a('على', after=43))
tag('L', tb, a('وفي') - 0.05, 'اتصل بالإسعاف فورًا', 'v', y=560, fs=64)
for k in range(3): v.s(tb + 0.2 * k, 'right_ting', gain=0.35)
v.s(a('على', after=43), 'soft_pulse', gain=0.7); v.s(a('طول.'), 'soft_pulse', gain=0.5)
# ── the eye (split) ──
t10 = a('وفي')
move(t10 - 0.2, 540)
v.b('pimg', t10 - 0.2, t1=te - 0.1, side='R', img='18-00', wipe=0.3, z0=1.12, z1=1.2)
v.b('pimg', t10 - 0.2, t1=te - 0.1, side='L', img='18-05', wipe=0.3, z0=1.04, z1=1.12)
tt = a('متحاولش')
v.b('art', t10, t1=te - 0.05, side='R', type='eye', y=760, tweeze=tt + 0.2, xmark=tt + 0.55)
tag('R', tt, te - 0.05, 'متحاولش تطلّعها', 'x', y=560, fs=64)
tg = a('غطّي')
v.b('art', t10, t1=te - 0.05, side='L', type='eye', y=760, cover=tg + 0.05, hosp=a('المستشفى'))
tag('L', tg, a('وروح') - 0.05, 'غطّي العين', 'v', y=560, fs=66)
v.s(tg + 0.05, 'gauze_wrap', d=0.5, gain=0.7); v.s(tg + 0.4, 'tape_rip', gain=0.6)
tag('L', a('وروح'), te - 0.05, 'المستشفى فورًا', 'v', y=560, fs=66)
# sources for the right-way section
v.b('src', t4, t1=a('ولو', after=38) - 0.1, text='American Red Cross')
v.b('src', a('ولو', after=38), t1=t10 - 0.1, text='NHS')
v.b('src', t10, t1=te - 0.1, text='St John Ambulance')
# caption modes
v.b('cm', 0, mode='x'); v.b('cm', a('الحاجة') - 0.05, mode='i'); v.b('cm', t3 - 0.05, mode='x'); v.b('cm', te - 0.05, mode='i')
# ── end: halves close like a door, logo at the seam, gauze ring ──
close = te + 0.4
v.b('nocap', te, t1=v.dur)
v.b('end', te - 0.05, close=close, logo=close + 0.1, ring=close + 0.45, tape=close + 1.5,
    title='معمل امتياز', title2='معاك من أول ثانية', share='شارك الفيديو… رد الفعل الأول بيفرق',
    title_t=a('امتياز…'), title2_t=a('معاك'), share_t=a('شارك'))
v.s(te - 0.05, 'divider_swoosh', dirn=1, gain=0.7); v.s(close, 'door_shut', gain=1.0); v.b('shake', close, d=0.3, a=10)
v.s(close + 0.45, 'gauze_wrap', d=1.0, gain=0.8); v.s(close + 1.5, 'tape_rip', gain=0.8)
v.s(a('معاك'), 'right_ting', gain=0.6)
v.b('div', 0, kf=DIV)
v.captions(maxw=4, maxc=24); v.save()
