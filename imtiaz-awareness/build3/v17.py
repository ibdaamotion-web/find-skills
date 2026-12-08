from s3 import V
v = V(17, 'chem'); a = v.at
te = a('معمل')
def chalk(t, text, x, y, fs=72, t1=None, cls='', dur=0.8, maxw=None, g=0.6):
    d = dict(text=text, x=x, y=y, fs=fs, cls=cls, dur=dur, t1=t1)
    if maxw: d['maxw'] = maxw
    v.b('chalk', t, **d); v.s(t, 'chalk', d=dur, gain=g)
# hook
v.s(0.0, 'lab_fizz', d=1.6, big=1, gain=1.0)
v.b('flask', 0, t1=a('واقف') - 0.6, img='17-00', x=260, y=300); v.s(0.05, 'glass_clink', i=0, gain=0.7)
v.b('gas', 0.3, t1=a('حسب') - 0.1, x=540, y=420, amt=0.85, spread=0.9)
chalk(0.45, 'كلور + منظف تاني', 250, 110, fs=84, t1=a('الخلطة') - 0.05, dur=1.3)
chalk(a('«عشان'), '«عشان ينضّف أقوى»', 230, 1100, fs=74, t1=a('مش') - 0.05, cls='yel', dur=0.9)
chalk(a('مش'), '✕ مش بتنضّف أكتر', 220, 1100, fs=74, t1=a('حسب') - 0.05, cls='red', dur=0.9)
v.b('flask', a('واقف') - 0.5, t1=a('حسب') - 0.05, img='17-01', x=260, y=300); v.s(a('واقف') - 0.5, 'glass_clink', i=1, gain=0.6)
chalk(a('بتطلّع'), 'دي بتطلّع غاز سام ☠', 200, 1230, fs=70, t1=a('حسب') - 0.05, cls='red', dur=0.9)
v.s(a('غاز'), 'gas_hiss', d=1.6, gain=0.7)
# ATSDR
chalk(a('الوكالة'), 'الوكالة الأمريكية للمواد السامة', 120, 300, fs=64, t1=a('الكلور', after=13) - 0.05, dur=1.2)
chalk(a('للمواد'), 'ATSDR', 380, 430, fs=120, t1=a('الكلور', after=13) - 0.05, cls='blue', dur=0.5)
v.b('src', a('الوكالة'), t1=a('والمكتبة') - 0.1, text='ATSDR (CDC)')
# reaction 1: bleach + ammonia -> chloramine
r1 = a('الكلور', after=13)
v.b('rxn', r1, t1=a('والكلور') - 0.05, a='bleach', b='nh3', p='nh2cl', x=540, y=720, mt=a('بيطلّع', after=14), s=1.9)
v.s(r1, 'glass_clink', i=2, gain=0.7); v.s(a('النشادر'), 'glass_clink', i=3, gain=0.7)
v.s(a('بيطلّع', after=14), 'lab_fizz', d=1.2, gain=0.8); v.s(a('غازات'), 'gas_hiss', d=1.8, gain=0.6)
v.b('gas', a('بيطلّع', after=14), t1=a('والكلور') - 0.05, x=540, y=900, amt=0.8, spread=0.8)
chalk(r1, 'كلور + نشادر ← كلورامين ☠', 120, 1150, fs=66, t1=a('والكلور') - 0.05, dur=3.6, g=0.5)
# reaction 2: bleach + acid cleaner -> chlorine gas
r2 = a('والكلور')
v.b('pour', r2, t1=a('بيطلّع', after=22) - 0.05, x=90, y=420, pour=r2 + 0.3, stop=a('زي') + 0.2, boil=a('حمض'))
v.s(r2 + 0.4, 'pour', d=1.6, gain=0.8); v.s(a('حمض'), 'boil_bubbles', d=2.4, gain=0.7)
chalk(a('زي'), 'زي منظفات التواليت', 300, 240, fs=58, t1=a('بيطلّع', after=22) - 0.05, cls='yel', dur=0.8)
r2b = a('بيطلّع', after=22)
v.b('rxn', r2b, t1=a('والمكتبة') - 0.05, a='bleach', b='hcl', p='cl2', x=540, y=720, mt=r2b + 0.9, s=1.9)
v.s(r2b + 0.9, 'lab_fizz', d=1.0, gain=0.8); v.s(r2b + 1.0, 'gas_hiss', d=1.2, gain=0.6)
v.b('gas', r2b + 0.9, t1=a('والمكتبة') - 0.05, x=540, y=900, amt=0.9, spread=0.8)
chalk(r2b, 'كلور + حمض ← غاز الكلور ☠', 120, 1150, fs=66, t1=a('والمكتبة') - 0.05, dur=1.3, g=0.5)
# NLM: can be deadly
tn = a('والمكتبة')
v.b('flask', tn, t1=a('وأول') - 0.05, img='17-02', x=260, y=240); v.s(tn, 'glass_clink', i=4, gain=0.6)
v.b('gas', tn + 0.5, t1=a('وأول') - 0.05, x=540, y=330, amt=0.5, spread=0.7)
chalk(a('الطبية'), 'المكتبة الطبية الأمريكية', 200, 1000, fs=60, t1=a('وأول') - 0.05, dur=1.0)
chalk(a('قاتلة'), 'قاتلة ☠', 330, 1130, fs=120, t1=a('وأول') - 0.05, cls='red', dur=0.5, g=0.8)
v.b('src', tn + 0.1, t1=a('الصح') - 0.1, text='NIH · National Library of Medicine')
# symptoms
ts = a('وأول')
v.b('flask', ts, t1=a('الصح') - 0.05, img='17-01', x=520, y=280, s=0.8)
for w, txt, y in [('كحة', '• كحة', 420), ('وحرقان', '• حرقان في العين والزور', 560), ('وضيق', '• ضيق في النفس', 700)]:
    chalk(a(w), txt, 60, y, fs=60, t1=a('الصح') - 0.05, dur=0.7, maxw=500, cls='red' if w == 'كحة' else '')
chalk(ts, 'أول علامة:', 60, 290, fs=64, t1=a('الصح') - 0.05, dur=0.6, cls='yel', maxw=480)
v.s(a('كحة'), 'cough_short', gain=0.9)
# the right way (CDC)
tr = a('الصح')
chalk(tr, 'الصح', 390, 560, fs=150, t1=a('مراكز') - 0.05, cls='yel', dur=0.6, g=0.8)
chalk(a('مراكز'), 'مراكز السيطرة على الأمراض (CDC)', 90, 220, fs=58, t1=a('متخلطش') - 0.05, dur=1.0)
v.b('flask', a('مراكز'), t1=a('متخلطش') - 0.05, img='17-04', x=260, y=380); v.s(a('مراكز'), 'glass_clink', i=5, gain=0.6)
rules = [('متخلطش', 'استخدم', 'متخلطش الكلور مع أي منظف', 'mix'), ('استخدم', 'افتح', 'كل منظف لوحده', 'one'), ('افتح', 'ولو', 'افتح الشباك والباب', 'win'),
         ('ولو', 'ولو', 'ريحة نفاذة وكحة؟ اطلع برّه', 'out'), ('ولو', 'معمل', 'التعب مكمّل؟ الطوارئ', 'er')]
prev = tr
for i, (w0, w1, txt, ic) in enumerate(rules):
    t0 = a(w0, after=prev + 0.01) if i != 4 else a('ولو', after=52.5); t1 = a(w1, after=t0 + 0.01) - 0.05 if i < 4 else te - 0.05
    v.b('safe', t0, t1=t1, n=i + 1, text=txt, icon=ic); v.s(t0, 'lab_beep', f=1200 + i * 150, gain=0.6); v.s(t0 + 0.08, 'glass_clink', i=i, gain=0.5)
    prev = t0
v.b('flask', a('افتح') + 0.2, t1=a('ولو', after=47) - 0.05, img='17-03', x=358, y=820, s=0.65)
v.s(a('تكح'), 'cough_short', gain=0.6)
v.b('src', a('مراكز'), t1=te - 0.1, text='CDC')
# end: atoms ring the logo, chalk writes the line
v.b('nocap', te, t1=v.dur)
v.b('end', te, title='معمل امتياز', title2='إحنا معمل كيميا… والكيميا مش لعبة', title_t=a('امتياز'), title2_t=a('إحنا'))
v.s(te, 'boil_bubbles', d=1.4, gain=0.5); v.s(te + 1.2, 'glass_clink', i=6, gain=0.8)
v.s(a('امتياز'), 'chalk', d=0.9, gain=0.6); v.s(a('إحنا'), 'chalk', d=1.0, gain=0.6); v.s(a('لعبة'), 'bloop_last', gain=1.0)
chalk(a('شارك'), 'شارك الفيديو مع كل اللي بينضّف البيت', 130, 1320, fs=44, t1=v.dur, cls='blue', dur=0.9, g=0.4)
v.captions(maxw=4, maxc=24); v.save()
