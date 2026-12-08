from s3 import V
v = V(13, 'gps'); a = v.at
tm = a('نجرح'); te = a('معمل')
v.b('hook', 0, t1=tm, img='13-00', words=[[w[0], w[1]] for w in v.W[:8]], res='منظمة الصحة العالمية: متعملوش', res_t=a('منظمة'))
v.b('nocap', 0, t1=a('هو'))
v.s(0.0, 'snake_hiss', d=1.6, gain=1.0); v.s(0.2, 'desert_wind', d=v.dur - 0.4, gain=0.4)
v.s(a('منظمة'), 'gps_ping', f=1568, gain=0.8); v.s(a('متعملوش'), 'barrier', gain=0.6)
# map
v.s(tm - 0.2, 'map_zoom', out=False, gain=0.8)
cams = [(0, 1200, 2000, .42, 0, 1), (tm, 1250, 2350, .5, 0, 1.0), (tm + 0.9, 1400, 3250, 1.0, 0, 1.2), (a('التلاتة'), 1200, 2050, .45, -4, 1.4),
        (a('الجرح'), 1420, 3380, 1.5, 0, 1.2), (a('والرباط'), 1400, 3100, 1.1, 2, 1.0), (a('الصح'), 1300, 2400, .5, 3, 1.2),
        (a('اهدى'), 1370, 2900, .9, 0, 1.2), (a('ثبّت'), 1410, 3300, 1.15, -2, 1.0), (a('ووديه'), 1880, 2950, .55, 0, 1.5),
        (a('وحسب'), 1200, 2000, .085, 0, 2.0), (te, 2350, 2350, 1.2, 0, 1.4)]
for t, x, y, z, r, d in cams:
    v.b('cam', t, x=x, y=y, z=z, r=r, d=d)
for t in [a('التلاتة'), a('الصح'), a('ووديه'), a('وحسب')]: v.s(t, 'map_zoom', out=True, gain=0.7)
for t in [a('الجرح'), te]: v.s(t, 'map_zoom', out=False, gain=0.7)
v.b('bitepin', tm + 0.2); v.s(tm + 0.2, 'pin_drop', gain=0.9); v.s(tm + 0.35, 'gps_ping', f=1568, gain=0.7)
v.b('carp', 0, kf=[[tm + 0.5, 0], [a('التلاتة'), 0.07], [a('الجرح'), 0.1], [a('والشفط'), 0.12], [a('الصح') - 0.1, 0.3], [a('اهدى'), 0.31], [a('ميتحرّكش'), 0.32], [a('ووديه'), 0.33], [te, 0.335]])
v.s(a('نشفط'), 'car_rise', d=1.2, gain=0.6); v.s(a('مبيطلّعش'), 'car_rise', d=1.6, f0=60, f1=190, gain=0.75); v.s(a('ممكن'), 'car_rise', d=1.3, gain=0.6)
# wrong ways
v.b('nav', tm, text='الطريق اللي في الأفلام', icon='x', cls='red')
v.b('closed', tm, t1=a('التلاتة') - 0.05, items=[{'text': 'نجرح مكان اللدغة', 't': tm}, {'text': 'نشفط السم بالبُق', 't': a('نشفط')}, {'text': 'نربط رباط مشدود', 't': a('ونربط')}])
for t in [tm, a('نشفط'), a('ونربط')]: v.s(t + 0.1, 'barrier', gain=0.9)
v.b('card', tm + 0.3, t1=a('التلاتة') - 0.05, img='13-01', title='مشهد الأفلام', tag='✗ غلط', tag_t=a('جامد'))
v.s(tm + 0.3, 'pin_drop', gain=0.35); v.s(a('جامد'), 'barrier', gain=0.5)
v.b('nav', a('التلاتة'), text='منظمة الصحة العالمية', icon='info', cls='navy'); v.s(a('التلاتة'), 'gps_ping', f=1175, gain=0.6)
v.b('who', a('التلاتة') + 0.2, t1=a('الجرح') - 0.05, head='التلاتة دول حسب المنظمة:', items=[{'text': 'ملهاش فايدة', 't': a('ملهاش')}, {'text': 'خطيرة', 't': a('خطيرة')}])
v.s(a('ملهاش'), 'barrier', gain=0.7); v.s(a('خطيرة'), 'barrier', gain=0.9)
v.b('src', a('منظمة') + 0.1, t1=a('الجرح') - 0.1, text='WHO')
# why
v.b('nav', a('الجرح'), text='ليه؟', icon='info', cls='red'); v.s(a('الجرح'), 'gps_ping', f=880, gain=0.6)
v.b('blood', a('بيفتح'), t1=a('الصح')); v.s(a('بيفتح'), 'snake_hiss', d=0.8, gain=0.35)
v.b('band', a('والرباط'), t1=a('الصح'), dmg=a('ممكن')); v.s(a('والرباط'), 'barrier', gain=0.9)
v.b('src', a('الجرح') + 0.3, t1=a('الصح') - 0.1, text='WHO')
# reroute
v.b('nav', a('الصح'), text='جاري إعادة توجيه المسار…', icon='re', cls='navy'); v.s(a('الصح'), 'reroute', gain=1.0)
steps = [('اهدى', '1 · اهدى… وخلّيه ميتحرّكش', 'up'), ('ثبّت', '2 · ثبّت مكان اللدغة', 'up'), ('اقلع', '3 · اقلع الخاتم والساعة', 'right'), ('ووديه', '4 · أقرب مستشفى فورًا', 'h')]
for w, txt, ic in steps:
    v.b('nav', a(w), text=txt, icon=ic); v.s(a(w), 'gps_ping', f=1175, gain=0.7); v.s(a(w) + 0.12, 'gps_ping', f=1568, gain=0.5)
v.b('splint', a('ثبّت') + 0.2, t1=a('ووديه')); v.s(a('ثبّت') + 0.2, 'barrier', gain=0.4)
cards = [('ثبّت', 'اقلع', '13-02', 'ثبّتها كأنها متجبّسة', None, None), ('اقلع', 'ووديه', '13-03', 'اقلع أي حاجة ضيقة', 'قبل ما يورم', 'قبل'),
         ('ووديه', 'العلاج', '13-04', 'أقرب مستشفى… فورًا', None, None), ('العلاج', 'وحسب', '13-05', 'المصل المضاد للسم', 'في المستشفى بس', 'غير')]
for w0, w1, img, title, tag, tw in cards:
    d = dict(img=img, title=title, t1=a(w1) - 0.05)
    if tag: d.update(tag=tag, tag_t=a(tw, after=a(w0)))
    v.b('card', a(w0) + 0.25, **d); v.s(a(w0) + 0.25, 'pin_drop', gain=0.35)
    if tag: v.s(a(tw, after=a(w0)), 'gps_ping', f=2093, gain=0.5)
v.b('hosp', a('ووديه') + 0.35); v.s(a('ووديه') + 0.35, 'pin_drop', gain=0.9)
v.b('reroute', a('ووديه') + 0.6, d=1.9); v.s(a('ووديه') + 0.6, 'car_rise', d=1.9, f0=140, f1=420, gain=0.35); v.s(a('ووديه') + 2.5, 'gps_ping', f=2093, gain=0.7)
v.b('src', a('اهدى') + 0.3, t1=a('وحسب') - 0.1, text='WHO')
# stat
v.b('nav', a('وحسب'), t1=te, text='منظمة الصحة العالمية', icon='info', cls='navy')
v.b('stat', a('وحسب'), t1=te, num=5000000, prefix='≈ ', suffix='', n='≈ 5,000,000', l='بيتلدغوا من تعابين كل سنة')
for k in range(8): v.s(a('وحسب') + 0.4 + k * 0.4, 'pin_drop', gain=0.25 + 0.03 * k)
v.b('src', a('وحسب') + 0.3, t1=te - 0.1, text='WHO')
# end
v.b('nocap', te, t1=v.dur)
v.b('end', te, arrive=a('امتياز') + 0.5, title='معمل امتياز… بيهتم بيك في أي مكان', share='شارك الفيديو… مع كل اللي بيسافر أو بيشتغل في الأرض', title_t=a('امتياز'), share_t=a('شارك'))
v.s(a('امتياز') + 0.5, 'arrived', gain=1.0)
v.captions(maxw=4, maxc=24); v.save()
