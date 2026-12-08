from s3 import V
v = V(16, 'cinema'); a = v.at
te = a('معمل'); tw = a('الصح')
shots = [(0, '16-00', [1.04, 1.16], [0, 0], '50% 70%'), (a('منقد'), '16-01', [1.08, 1.2], [20, 0], '50% 60%'), (a('بوتاجاز'), '16-02', [1.06, 1.16], [-20, 0], '50% 50%'),
         (a('دفاية'), '16-00', [1.25, 1.35], [40, -20], '30% 75%'), (a('أوضة'), '16-00', [1.0, 1.06], [0, 0], '50% 50%'),
         (a('أعراضه'), '16-03', [1.05, 1.18], [0, 0], '50% 40%'), (a('ولو', after=28), '16-00', [1.1, 1.22], [0, 0], '60% 70%'),
         (a('أي', after=34), '16-01', [1.15, 1.3], [0, 0], '50% 60%'), (tw, '16-04', [1.04, 1.12], [0, 0], '50% 50%'),
         (a('الفحم', after=40), '16-01', [1.05, 1.1], [0, 0], '50% 60%'), (a('متستخدمش'), '16-02', [1.05, 1.12], [0, 0], '50% 50%'),
         (a('ولو', after=49), '16-03', [1.05, 1.15], [0, 0], '50% 40%'), (a('افتح'), '16-04', [1.05, 1.15], [0, 0], '50% 50%'),
         (a('ولو', after=57), '16-05', [1.04, 1.16], [0, 0], '50% 45%')]
for t, img, z, pan, org in shots:
    v.b('shot', t, img=img, zoom=z, pan=pan, origin=org)
v.b('window', tw)
# gas: invisible until it is named, rises slowly, drains after the window opens
v.b('gas', 0, level=[[0, 0.04], [a('اسمه'), 0.22], [a('أعراضه'), 0.4], [a('نايم'), 0.58], [tw, 0.75], [tw + 0.8, 0.75], [tw + 4.0, 0.0], [v.dur, 0.0]],
    vis=[[0, 0], [a('اسمه'), 0], [a('أول', after=18) + 0.4, 0.95], [tw + 3, 0.95], [tw + 4.2, 0]])
# blackouts: opening, after "مُتصحاش خالص", before the morning reveal
v.b('blackk', 0, seq=[[0, 1], [0.5, 0], [a('خالص') - 0.1, 0], [a('خالص') + 0.5, 1], [a('وحسب') + 0.05, 1], [a('وحسب') + 0.3, 0], [te - 0.6, 0], [te, 1], [v.dur, 1]])
v.s(0.05, 'crackle_close', gain=1.0); v.s(0.3, 'ember_bed', d=tw - 0.3, gain=0.55); v.s(0.0, 'night_wind', d=tw + 1.0, gain=0.45)
v.b('card', a('آخر'), t1=a('والسبب') - 0.05, l1='آخر ليلة', cls='red'); v.s(a('آخر'), 'doom_boom', gain=1.0); v.s(a('آخر'), 'film_tick', gain=0.5)
v.b('ghost', a('ملوش'), t1=a('منقد') - 0.1, text='ملوش لون… ولا ريحة', x=150, y=700, fs=96)
v.b('card', a('أول', after=18), t1=a('مش', after=19) - 0.05, l1='أول أكسيد الكربون', l2='Carbon Monoxide · CO'); v.s(a('أول', after=18), 'film_tick', gain=0.7); v.s(a('أول', after=18), 'doom_boom', gain=0.5)
for w, x, y in [('صداع', 600, 560), ('ودوخة', 140, 800), ('وغثيان', 520, 1040)]:
    v.b('ghost', a(w), t1=a('ولو', after=28) - 0.05, text=w.replace('و', '', 1) if w != 'صداع' else w, x=x, y=y, fs=110, cls='red'); v.s(a(w), 'doom_boom', gain=0.25)
v.b('ghost', a('زي'), t1=a('ولو', after=28) - 0.05, text='زي دور برد عادي', x=210, y=1300, fs=80)
v.s(a('ولو', after=28), 'sleep_breath', d=a('خالص') - a('ولو', after=28) + 0.4, slow=1, gain=0.8)
v.b('card', a('وحسب'), t1=a('أي', after=34) - 0.05, l1='مراكز السيطرة على الأمراض', l2='CDC · الولايات المتحدة'); v.s(a('وحسب'), 'film_tick', gain=0.7)
for w, x, y in [('أحمر', 640, 560), ('رمادي', 360, 800), ('أسود…', 120, 1040)]:
    v.b('ghost', a(w), t1=tw - 0.05, text=w.rstrip('…'), x=x, y=y, fs=110); v.s(a(w), 'crackle_close', gain=0.45)
v.s(a('بيطلّع', after=38), 'doom_boom', gain=0.4)
v.b('src', a('أول', after=18) + 0.1, t1=tw - 0.1, text='CDC')
# the right way: window opens
v.s(tw, 'window_open', gain=1.0); v.s(tw + 0.3, 'birds', d=2.5, gain=0.25)
v.b('ghost', a('برّه'), t1=a('مش', after=42) - 0.05, text='✓ برّه البيت', x=330, y=560, fs=100)
for w, x, y in [('الأوضة', 560, 760), ('الصالة', 180, 960), ('الجراج', 520, 1160)]:
    v.b('ghost', a(w, after=42), t1=a('متستخدمش') - 0.05, text='✕ ' + w, x=x, y=y, fs=96, cls='red'); v.s(a(w, after=42), 'film_tick', gain=0.55)
v.b('ghost', a('تدفّي'), t1=a('ولو', after=49) - 0.05, text='✕ مش للتدفئة', x=260, y=760, fs=110, cls='red'); v.s(a('تدفّي'), 'film_tick', gain=0.6)
v.b('ghost', a('افتح'), t1=a('ولو', after=57) - 0.05, text='افتح… واطلع برّه', x=180, y=560, fs=100); v.s(a('افتح'), 'window_open', gain=0.8)
v.b('ghost', a('وروح'), t1=a('ولو', after=57) - 0.05, text='الطوارئ فورًا', x=300, y=760, fs=100, cls='red'); v.s(a('وروح'), 'film_tick', gain=0.5)
for k in range(4): v.s(a('إنذار') + k * 0.55, 'co_alarm', gain=0.6)
v.b('ghost', a('ركّب'), t1=te - 0.6, text='جهاز إنذار جنب أوض النوم', x=100, y=560, fs=86)
v.b('src', tw + 0.2, t1=te - 0.6, text='CDC')
# end
v.b('nocap', te - 0.3, t1=v.dur)
v.b('end', te, open=te + 0.25, title='معمل امتياز… عايزك تصحى بكرة بخير', share='شارك الفيديو… قبل ليلة الشتا الجاية', title_t=a('عايزك'), share_t=a('شارك'))
v.s(te + 0.25, 'window_open', gain=1.0); v.s(te + 0.6, 'birds', d=6.5, gain=0.55); v.s(a('عايزك') + 0.3, 'relief_breath', gain=0.9)
v.captions(maxw=5, maxc=30); v.save()
