from s3 import V
v = V(14, 'pixel'); a = v.at
W = v.W
def seg(i0, i1): return [[w[0], w[1]] for w in W[i0:i1]]
T = {k: a(k) for k in []}
s1, s1b, s2, s3, s4, s5, te = a('الرز', after=8), a('والبذور'), a('ولو'), a('والسموم'), a('يعني'), a('الصح'), a('معمل')
v.b('hook', W[0][1], t1=s1 - 0.02, lines=[{'w': seg(0, 5)}, {'w': seg(5, 7)}, {'w': seg(7, 11), 'r': 1}, {'w': seg(11, 13)}])
v.b('nocap', 0, t1=s1 - 0.02)
v.s(0.0, 'chip_start', gain=0.9)
for w in W[:13]: v.s(w[1], 'chip_tick', gain=0.35)
B1 = (48, 180, 174, 223); B2 = (45, 110, 180, 230); B5 = (70, 58, 130, 166)
v.b('scene', 0, t1=s1, img='14-00', box=B1)
v.b('scene', s1, bgk='rice'); v.b('scene', s1b, bgk='fire')
v.b('scene', s2, img='14-01', box=B2, t1=s3); v.b('scene', s3, img='14-02', box=B2, t1=s4); v.b('scene', s4)
v.b('scene', s5)
rule_imgs = [('برّد', '14-03'), ('وحطه', '14-04'), ('لما', '14-00'), ('ومتسخّنوش', '14-05')]
for w, im in rule_imgs: v.b('scene', a(w, after=s5), img=im, box=B5)
v.b('scene', te)
for t in [s1, s1b, s2, s3, s4, s5, te]: v.s(t - 0.05, 'chip_dissolve', gain=0.7)
for w, _ in rule_imgs: v.s(a(w, after=s5) - 0.05, 'chip_dissolve', gain=0.4)
# HUD
for t, st, tx in [(0, 'STAGE 0', 'الرز البايت'), (s1, 'BOSS', 'باسيلس سيريوس'), (s2, 'STAGE 2', 'الرز على الرخامة'), (s3, 'STAGE 3', 'التسخين'), (s4, 'STAGE 4', 'فين المشكلة؟'), (s5, 'RULES', 'قواعد المرحلة · NHS')]:
    v.b('hudtxt', t, st=st, text=tx)
def tag(t, text, x, y, t1, cls='', fs=None, snd='chip_blip', i=0, g=0.6):
    d = dict(text=text, x=x, y=y, t1=t1, cls=cls)
    if fs: d['fs'] = fs
    v.b('tag', t, **d)
    if snd: v.s(t, snd, i=i, gain=g)
# hook monsters + hit
v.b('mon', a('سم'), t1=s1, area=[80, 270, 110, 70], n=[[a('سم'), 3]], shield=a('والتسخين'), seed=4)
v.s(a('سم'), 'chip_boing', gain=0.7)
tag(a('والتسخين') + 0.1, 'HIT!', 600, 780, a('والتسخين') + 0.6, cls='hit', snd='chip_hit', g=0.8); v.s(a('والتسخين') + 0.15, 'chip_shield', gain=0.8)
tag(a('مبيشيلوش'), 'HIT!', 200, 900, a('مبيشيلوش') + 0.5, cls='hit', snd='chip_hit', g=0.7); v.s(a('مبيشيلوش') + 0.05, 'chip_shield', gain=0.9)
# boss: spores in raw rice
v.b('mon', s1, t1=s1b, area=[30, 100, 210, 180], n=[[a('فيه', after=8), 4], [a('بذور'), 9]], shield=a('بذور'), seed=7)
v.s(a('فيه', after=8), 'chip_boing', gain=0.5); v.s(a('بذور'), 'chip_shield', gain=0.6)
tag(a('باسيلس'), 'BOSS: باسيلس سيريوس', 170, 1150, s1b - 0.05, cls='red', fs=64, i=2)
v.b('mon', s1b, t1=s2, area=[50, 248, 170, 50], n=[[s1b, 7]], shield=s1b, seed=9)
tag(a('بتعيش'), 'بتعيش بعد الطبخ!', 220, 330, s2 - 0.05, cls='gold', i=3)
# counter: clock + multiply
v.b('clock', a('الرز', after=16.5), t1=s3 - 0.02, hours=10)
for k in range(int((s3 - a('الرز', after=16.5)) / 0.5)): v.s(a('الرز', after=16.5) + k * 0.5, 'chip_tick', gain=0.18)
mt = [a('بتصحى'), a('وتتكاثر'), a('وتتكاثر') + 0.45, a('وتطلّع')]
v.b('mon', s2, t1=s3, area=[60, 200, 150, 120], n=[[s2, 2], [mt[0], 4], [mt[1], 8], [mt[2], 16], [mt[3], 24]], mulshow=1, seed=12)
for i, t in enumerate(mt): v.s(t, 'chip_multiply', i=i, gain=0.8)
tag(a('سموم'), 'سموم!', 400, 1180, s3 - 0.05, cls='red', fs=76, snd='chip_hit', g=0.5)
# toxins vs reheating
v.b('hp', s3, t1=s4 - 0.02, label='السموم')
v.b('mon', s3, t1=s4, area=[60, 180, 150, 140], n=[[s3, 10]], shield=s3, col='#c43cff', seed=15)
for t, x, y in [(a('بالتسخين'), 200, 600), (a('بالتسخين') + 0.45, 600, 760)]:
    tag(t, 'HIT!', x, y, t + 0.5, cls='hit', snd='chip_hit', g=0.8); v.s(t + 0.05, 'chip_shield', gain=0.9)
tag(a('بالتسخين') + 0.9, 'ولا اتأثرت!', 330, 940, s4 - 0.05, cls='gold', i=1)
tag(a('ترجيع'), 'ترجيع', 160, 1180, s4 - 0.05, cls='red', i=2); tag(a('وإسهال'), 'إسهال', 640, 1180, s4 - 0.05, cls='red', i=3)
v.b('src', s1 + 0.2, t1=s4 - 0.05, text='NHS · Food Standards Agency')
# the real problem
v.b('mon', s4, t1=s5, area=[20, 385, 230, 40], n=[[s4, 5]], seed=21)
tag(a('مش', after=s4), '✗  التسخين', 320, 520, s5 - 0.05, cls='red', fs=84, snd='chip_hit', g=0.6)
tag(a('اتساب', after=s4), '✓  الرز اتساب إزاي قبله', 140, 800, s5 - 0.05, cls='green', fs=72, i=4)
v.b('src', s4 + 0.2, t1=s5 - 0.05, text='Food Standards Agency')
# rules
tag(s5 + 0.1, 'قواعد المرحلة', 250, 560, a('برّد') - 0.05, cls='gold', fs=86, i=5)
items = [('برّد', 'ساعة', 'برّده في خلال ساعة'), ('وحطه', 'التلاجة', 'وحطه في التلاجة'), ('متسيبهوش', 'يوم', 'مش أكتر من يوم في التلاجة'),
         ('لما', 'طالع', 'سخّنه لحد ما البخار يطلع'), ('ومتسخّنوش', 'يترمي', 'مرة واحدة بس… والباقي يترمي')]
its = []
for i, (w0, wd, txt) in enumerate(items):
    t0 = a(w0, after=s5); td = a(wd, after=t0)
    its.append({'text': txt, 't': t0, 'done': td}); v.s(t0, 'chip_blip', i=i, gain=0.5)
    v.b('ach', td, text=txt); v.s(td, 'chip_ach', gain=0.85)
v.b('rules', s5, t1=te, items=its)
v.s(a('يترمي') + 0.25, 'chip_boing', gain=0.5)
v.b('src', s5 + 0.2, t1=te - 0.05, text='NHS')
# end: LEVEL CLEAR
v.b('nocap', te, t1=v.dur)
v.b('end', te, real=te + 2.1, clear=te + 2.3, title='معمل امتياز… بيهتم بيك وبأكل بيتك', share='شارك الفيديو مع اللي بيطبخ في بيتك', title_t=a('امتياز'), share_t=a('شارك'))
for k in range(12): v.s(te + 0.25 + k * 0.14, 'chip_blip', i=k % 6, gain=0.22)
v.s(te + 2.3, 'chip_clear', gain=1.0)
caps = v.captions(maxw=4, maxc=24)
for w in v.W:
    if s1 <= w[1] < te: v.s(w[1], 'chip_tick', gain=0.12)
v.save()
