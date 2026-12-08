from s3 import V
v = V(15, 'calendar'); a = v.at
tB, tC, tD, tE, te = a('تاريخ'), a('وحسب'), a('والغلط'), a('الصح'), a('معمل')
# A — hook: calendar tears to 60 days, rack-focus to the macro drop
v.b('photo', 0, t1=tB, img='15-00', blur=[[0, 0], [0.45, 9]], zoom=[1.05, 1.16])
pages = [[0, '1', 'يوم'], [0.55, '9', 'يوم'], [0.85, '18', 'يوم'], [1.12, '27', 'يوم'], [1.38, '36', 'يوم'], [1.62, '45', 'يوم'], [a('شهرين'), '60', 'يوم!', '#DD352A']]
v.b('cal', 0, t1=tB - 0.05, x=260, y=290, month='القطرة اتفتحت', pages=pages, blur=[[0, 0], [a('ممكن') - 0.2, 0], [a('ممكن') + 0.4, 9]], scale=[[0, 1], [a('ممكن') - 0.2, 1], [a('ممكن') + 0.4, 0.82]])
for k, p in enumerate(pages[1:]): v.s(p[0], 'page_rip', d=0.3 if k == len(pages) - 2 else 0.2, gain=0.9 if k == len(pages) - 2 else 0.55)
v.b('drop', a('ممكن'), t1=tB - 0.05, x=280, y=560, img='15-01', mic=[[a('ممكن'), 4], [a('بتأذي'), 12], [a('عينك'), 24], [a('تعالجها'), 40]])
v.s(a('ممكن'), 'droplet', gain=1.0)
for w in ['بتأذي', 'عينك', 'تعالجها']: v.s(a(w), 'glass_soft', f=2600 if w == 'عينك' else 2093, gain=0.35)
# B — expiry is for the sealed bottle
v.b('box', tB, t1=tC - 0.05, x=230, y=200, s=1.3, exp='EXP 12/2027', lock_t=a('مقفولة') - 0.3, open_t=a('تتفتح'))
v.s(tB, 'page_flick', gain=0.6); v.s(a('مقفولة') - 0.3, 'glass_soft', f=1568, gain=0.5); v.s(a('تتفتح'), 'cap_click', gain=1.0)
v.b('note', a('ده'), t1=a('العدّاد') - 0.05, text='التاريخ ده… للقطرة المقفولة', x=130, y=1130, fs=56, rot=-3, cls='pink'); v.s(a('ده'), 'sticky_note', gain=0.7)
v.b('note', a('العدّاد'), t1=tC - 0.05, text='اتفتحت؟ العدّاد بيبدأ من يوم 1', x=110, y=1130, fs=56, rot=2, cls='blue'); v.s(a('العدّاد'), 'sticky_note', gain=0.7)
# C — NHS: most drops are thrown away 4 weeks after opening
v.b('grid', tC, t1=tD - 0.05, y=250, head='أغلب القطرات: 4 أسابيع بعد الفتح', f0=a('أغلب'), f1=a('فتحها'), circle=a('فتحها'))
v.s(tC, 'page_flick', gain=0.6)
for k in range(7): v.s(a('أغلب') + (a('فتحها') - a('أغلب')) * k / 6, 'page_flick', gain=0.3)
v.s(a('فتحها'), 'marker_write', d=0.6, gain=0.7)
v.b('stamp', a('تترمي'), t1=tD - 0.05, text='تترمي', x=360, y=880, fs=96, rot=-7); v.s(a('تترمي'), 'rubber_stamp', gain=1.0)
v.b('note', a('إلا'), t1=tD - 0.05, text='إلا لو العلبة كاتبة مدة تانية', x=150, y=1120, fs=50, rot=2, cls='green'); v.s(a('إلا'), 'sticky_note', gain=0.6)
v.b('src', a('إرشادات'), t1=tD - 0.1, text='Moorfields Eye Hospital (NHS)')
# D — never share drops
v.b('photo', tD, t1=tE, img='15-02', blur=[[tD, 6], [tD + 0.6, 0]], zoom=[1.04, 1.14])
v.b('note', a('نسلّف'), t1=tE - 0.05, text='نسلّف القطرة؟', x=560, y=250, fs=62, rot=3, cls='pink'); v.s(a('نسلّف'), 'sticky_note', gain=0.7)
v.b('note', a('«خد'), t1=tE - 0.05, text='«خد قطّر من بتاعتي»', x=110, y=430, fs=56, rot=-3); v.s(a('«خد'), 'sticky_note', gain=0.6)
v.b('stamp', a('متتشاركش'), t1=tE - 0.05, text='متتشاركش أبدًا', x=170, y=820, fs=100, rot=-7); v.s(a('متتشاركش'), 'rubber_stamp', gain=1.0)
v.b('src', tD + 0.3, t1=tE - 0.1, text='Moorfields Eye Hospital (NHS)')
# E — the right way: sticky notes on the mirror
v.b('mirror', tE, t1=v.dur); v.s(tE, 'glass_soft', f=1318, gain=0.6); v.s(tE + 0.1, 'glass_soft', f=1976, gain=0.4)
v.b('note', tE + 0.05, t1=a('أول', after=32) - 0.05, text='الصح:', x=400, y=560, fs=110, rot=-2, cls='green'); v.s(tE + 0.05, 'sticky_note', gain=0.8)
steps = [('أول', 'اكتب تاريخ الفتح على العلبة', 330, 3, '15-03', 'اغسل'), ('اغسل', 'اغسل إيدك قبل ما تقطّر', 560, -2, '15-04', 'متخلّيش'),
         ('متخلّيش', 'الطرف ميلمسش أي حاجة', 790, 2, '15-00', 'ولو'), ('ولو', 'اسأل الصيدلي على المدة', 1020, -3, '15-05', 'معمل')]
cls = ['', 'blue', 'pink', 'green']
for i, (w, txt, y, rot, img, nxt) in enumerate(steps):
    t0 = a(w, after=32); t1 = a(nxt, after=t0) - 0.05
    v.b('note', t0, t1=te - 0.05, text=f'{i + 1}. {txt}', x=470, y=y, fs=52, rot=rot, cls=cls[i], maxw=540); v.s(t0, 'sticky_note', gain=0.8)
    v.b('pol', t0 + 0.25, t1=t1, img=img, x=100, y=330 + (i % 2) * 40, w=330, h=520, rot=-5 + i * 3); v.s(t0 + 0.25, 'page_flick', gain=0.5)
v.s(a('اكتب'), 'marker_write', d=0.9, gain=0.8)
v.b('stamp', a('الفتح', after=34), t1=a('اغسل') - 0.05, text='فُتحت يوم 8/12', x=110, y=960, fs=58, rot=-8); v.s(a('الفتح', after=34), 'rubber_stamp', gain=0.9)
v.b('src', tE + 0.3, t1=te - 0.1, text='Moorfields Eye Hospital (NHS) · NHS')
# F — end: hand-drawn logo note on the mirror -> real logo, then the cap clicks shut
v.b('nocap', te, t1=v.dur)
v.b('end', te, real=a('أمانة') - 0.2, title='معمل امتياز… عينك أمانة', share='شارك الفيديو… في كل بيت فيه قطرة مفتوحة', title_t=a('امتياز'), share_t=a('شارك'))
v.s(te, 'sticky_note', gain=1.0); v.s(te + 0.4, 'marker_write', d=1.2, gain=0.6); v.s(a('أمانة') - 0.2, 'cap_click', gain=1.0)
caps = v.captions(maxw=4, maxc=24)
for c in caps:
    if c['w'][0][1] < te: v.s(c['w'][0][1] - 0.04, 'page_flick', gain=0.14)
v.save()
