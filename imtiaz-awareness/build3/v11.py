from s3 import V
v = V(11, 'vhs'); a = v.at
for i,l in enumerate(sorted(set(w[2] for w in v.W))): pass
t_hook_end = a('المادة') - 0.05
# ---------- pre-roll + hook ----------
v.b('mode', 0, m='play'); v.s(0.0, 'vhs_play', gain=0.9); v.s(0.15, 'vhs_bed', d=v.dur - 0.3, gain=0.35)
v.b('photo', 0, img='11-00', zoom=[1.12, 1.25], pan=-30, dark=.8)
lines = [[w[0], w[1]] for w in v.W if w[1] < t_hook_end]
L1 = [x for x in lines if x[1] < a('وأول')]; L2 = [x for x in lines if a('وأول') <= x[1] < a('خلّيه')]
L3 = [x for x in lines if a('خلّيه') <= x[1] < a('استنى')]; L4 = [x for x in lines if x[1] >= a('استنى')]
v.b('hook', L1[0][1], t1=t_hook_end, lines=[{'w': L1, 'r': 0}, {'w': L2, 'r': 0}, {'w': L3, 'r': 1}, {'w': L4, 'r': 0}])
v.b('nocap', 0, t1=t_hook_end)
v.b('mode', a('خلّيه'), m='rew'); v.s(a('خلّيه') - 0.05, 'vhs_rewind', d=1.0, gain=0.9)
v.b('mode', a('استنى'), m='pause'); v.b('glitch', a('استنى')); v.s(a('استنى') - 0.03, 'vhs_stop', gain=0.8); v.s(a('استنى'), 'vhs_static', d=0.35, gain=0.6)
# ---------- diagram ----------
td = a('المادة'); v.b('mode', td, m='play'); v.b('blue', td - 0.01, t1=a('عشان', after=15) - 0.02)
v.s(td - 0.05, 'vhs_static', d=0.3, gain=0.6); v.s(td, 'ui_tick_vhs', gain=0.7)
down = a('حرقت'); up = a('ممكن')
v.b('diag', td, down=down - 0.2, downD=1.6, up=up, upD=1.4, lab1=a('حرقت') + 0.1, lab2=a('طالعة') - 0.4, x2=a('طالعة'))
v.s(down - 0.25, 'gulp', gain=0.9); v.s(down + 0.1, 'burn_fizz', d=1.5, gain=0.55)
v.b('mode', up, m='rew'); v.s(up - 0.05, 'vhs_rewind', d=1.4, gain=0.75); v.s(up + 0.2, 'burn_fizz', d=1.3, gain=0.45)
v.s(a('طالعة'), 'mag_slam' if False else 'vhs_stop', gain=0.55)
v.b('src', td + 0.3, t1=a('وهو') - 0.1, text='MedlinePlus (NIH)')
ta = a('وهو'); v.b('mode', ta, m='play')
v.b('airway', ta, t1=a('عشان', after=15) - 0.02, flow=a('بيرجّع') , stop=a('ونَفَسه'), lab=a('يتشرّق'))
v.s(a('بيرجّع') - 0.1, 'gulp', gain=0.6); v.s(a('يتشرّق'), 'choke_cough', gain=0.5)
v.s(a('يقف'), 'vhs_static', d=0.5, gain=0.5); v.b('glitch', a('يقف'))
v.b('src', ta + 0.2, t1=a('عشان', after=15) - 0.1, text='NHS 111 Wales')
# ---------- NHS menu ----------
tm = a('عشان', after=15)
v.b('photo', tm, img='11-00', zoom=[1.3, 1.4], pan=40, dark=.45); v.s(tm - 0.03, 'vhs_static', d=0.3, gain=0.6)
v.b('menu', tm, t1=a('طب') - 0.03, title='الخدمة الصحية البريطانية (NHS):',
    items=[{'text': 'متحاولش تخلّيه يرجّع', 't': a('متحاولش')}, {'text': 'متدخّلش إيدك في بُقّه', 't': a('ومتدخّلش')}])
v.s(a('الخدمة') , 'ui_tick_vhs', gain=0.6)
v.s(a('متحاولش'), 'vhs_stop', gain=0.7); v.s(a('ومتدخّلش'), 'vhs_stop', gain=0.7)
v.b('src', tm + 0.3, t1=a('طب') - 0.1, text='NHS')
# ---------- STOP ----------
ts = a('طب'); v.b('mode', ts, m='stop'); v.b('glitch', ts); v.s(ts - 0.04, 'vhs_stop', gain=1.0); v.s(ts, 'vhs_static', d=0.25, gain=0.5)
v.b('blue', ts, t1=a('اهدى') - 0.02); v.b('stop', ts, t1=a('اهدى') - 0.02, text='طب نعمل إيه؟'); v.b('nocap', ts, t1=a('اهدى') - 0.02)
# ---------- chapters ----------
tc = a('اهدى'); v.b('mode', tc, m='play'); v.s(tc - 0.05, 'vhs_play', gain=0.8)
ch = [('اهدى', '11-02', 'اهدى… وبعّده عن المادة', [1.08, 1.2], 30),
      ('لو', '11-01', 'خلّيه يتفّها', [1.1, 1.22], -25),
      ('اتصل', '11-03', 'اتصل بالإسعاف فورًا', [1.06, 1.18], 20),
      ('وخد', '11-04', 'خُد العلبة معاك', [1.1, 1.24], -30),
      ('ولو', None, 'فقد الوعي؟ على جنبه', None, 0),
      ('والأهم', '11-05', 'الأهم: فوق وبعيد', [1.08, 1.2], 25)]
nxts = [a(c[0], after=25) for c in ch] + [a('معمل', after=50)]
for i, (w, img, txt, z, pan) in enumerate(ch):
    t0 = nxts[i]; t1 = nxts[i + 1] - 0.03
    if img: v.b('photo', t0, img=img, zoom=z, pan=pan, dark=.85)
    else: v.b('blue', t0, t1=t1); v.b('recov', t0 + 0.3, t1=t1)
    v.b('chap', t0, t1=t1, n=i + 1, text=txt)
    if i: v.s(t0 - 0.03, 'vhs_static', d=0.28, gain=0.55)
    v.s(t0 + 0.1, 'ui_tick_vhs', gain=0.7); v.s(t0 + 0.25, 'ui_tick_vhs', gain=0.45)
tch = nxts[5]; up = a('فوق', after=45)
v.b('chips', tch, t1=nxts[6] - 0.03, up=up, items=[{'text': 'الكلور', 't': a('الكلور', after=44)}, {'text': 'المطهرات', 't': a('والمطهرات')}, {'text': 'الأدوية', 't': a('والأدوية')}])
for k in ['الكلور', 'والمطهرات', 'والأدوية']: v.s(a(k, after=44), 'ui_tick_vhs', gain=0.9)
v.s(up - 0.05, 'vhs_rewind', d=0.6, gain=0.5)
v.b('src', nxts[2] + 0.3, t1=nxts[4] - 0.1, text='NHS · Poison Control')
v.b('src', nxts[4] + 0.3, t1=nxts[5] - 0.1, text='NHS')
v.b('src', tch + 0.3, t1=nxts[6] - 0.1, text='Poison Control')
# ---------- END: static -> eject ----------
te = nxts[6]; v.b('glitch', te); v.b('mode', te, m='stop'); v.b('photo', te, img='11-05', zoom=[1.2, 1.2], dark=.25, t1=te + 0.35)
v.s(te - 0.05, 'vhs_static', d=0.45, gain=0.8)
v.b('nocap', te, t1=v.dur)
v.b('end', te, eject=te + 0.4, title='معمل امتياز… عشان بيتك يفضل في أمان', share='شارك الفيديو… يمكن تنقذ طفل', title_t=a('امتياز'), share_t=a('شارك'))
v.s(te + 0.35, 'vhs_eject', gain=1.0)
v.captions(); v.save()
