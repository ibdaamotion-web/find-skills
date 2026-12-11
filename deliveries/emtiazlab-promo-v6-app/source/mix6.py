import json, wave, sys, numpy as np, scipy.signal as ss
exec(open('../v4/lib2.py').read())
D = 52.0; N = int(D * SR); O = 1.5
NOMUSIC = '--nomusic' in sys.argv
MUSG = next((float(a.split('=')[1]) for a in sys.argv if a.startswith('--musg=')), .34)

def st2(l, r): return np.stack([l, r], 1)
def ringback():
    t = tt(.42); x = (np.sin(2*np.pi*425*t) + .5*np.sin(2*np.pi*450*t)) * np.minimum(1, t/.01) * np.minimum(1, (.42-t)/.02)
    return bp(x, 300, 3400) * .32
def hangup():
    o = np.zeros(int(.6*SR))
    for k, f in enumerate([620, 520, 440]):
        t = tt(.11); x = np.sin(2*np.pi*f*t) * np.minimum(1, t/.005) * np.minimum(1, (.11-t)/.01); i = int(k*.16*SR); o[i:i+len(x)] += x
    return bp(o, 300, 3400) * .3
def pings(n, d, f1, f2, amp, tspread, dec=(0.015, .1), tail=.0):
    L = np.zeros(int(d*SR)); R = np.zeros(int(d*SR))
    for k in range(n):
        ti = rng.exponential(tspread) if rng.random() > tail else rng.uniform(0, d*.8)
        if ti > d - .15: continue
        f = rng.uniform(f1, f2); dc = rng.uniform(*dec); t = tt(min(.4, dc*6))
        x = (np.sin(2*np.pi*f*t) + .4*np.sin(2*np.pi*f*2.76*t)) * np.exp(-t/dc) * amp * rng.uniform(.3, 1) * np.exp(-ti/(tspread*3+1e-9))
        p = rng.uniform(-.8, .8); i = int(ti*SR); j = min(len(L), i+len(x))
        L[i:j] += x[:j-i]*min(1, 1-p); R[i:j] += x[:j-i]*min(1, 1+p)
    return st2(L, R)
def crack(g=1.0, big=False):
    d = .9 if big else .6; t = tt(d); n = rng.standard_normal(len(t))
    burst = hp(n, 2500) * np.exp(-t/.012) * 1.1
    crunch = bp(n, 250, 1600) * np.exp(-t/(.05 if big else .03)) * .7
    low = np.sin(2*np.pi*np.cumsum(90*np.exp(-t*20)+45)/SR) * np.exp(-t/.12) * (.9 if big else .5)
    m = burst + crunch + low
    p = pings(40 if big else 18, d, 2500, 9500, .35, .05 if big else .03)
    return st2(m, m) + p * 1.2 * g
def shatter():
    d = 2.6; t = tt(d); n = rng.standard_normal(len(t))
    init = hp(n, 1200) * np.exp(-t/.06) * 1.1 + bp(n, 300, 3000) * np.exp(-t/.15) * .7 + lp(n, 200) * np.exp(-t/.3) * 1.5
    p1 = pings(320, d, 2000, 10500, .3, .35, (.012, .09))
    p2 = pings(60, d, 1800, 8000, .18, 1.0, (.02, .12), tail=.6)
    return st2(init, init) * .9 + p1 + p2
def subdrop():
    t = tt(1.8); return np.sin(2*np.pi*np.cumsum(70*np.exp(-t*1.6)+26)/SR) * np.minimum(1, t/.01) * np.exp(-t/.9) * .9
def buzz():
    o = np.zeros(int(.7*SR))
    for k in range(3):
        t = tt(.16); x = np.sign(np.sin(2*np.pi*165*t)) * .5 + np.sin(2*np.pi*165*t) * .5; x *= np.minimum(1, t/.01) * np.minimum(1, (.16-t)/.02)
        i = int(k*.22*SR); o[i:i+len(x)] += lp(x, 900)
    return o * .45
def paper():
    t = tt(.55); n = rng.standard_normal(len(t)); am = np.abs(lp(rng.standard_normal(len(t)), 40)); am /= am.max()
    return bp(n, 1500, 7500) * am * np.sin(np.pi*t/.55) * .55
def flashzap():
    t = tt(.25); f = np.geomspace(2500, 9000, len(t)); return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t/.08) * .12
def typing():
    o = np.zeros(int(.6*SR))
    for k in range(3): c = tick(2400, .18); i = int(k*.18*SR); o[i:i+len(c)] += c
    return o
def assemble():
    s = shatter()[:int(.95*SR)][::-1].copy(); w = whoosh(.95, 300, 7000, .5, .6, -.6, .5)[::-1].copy()
    n = min(len(s), len(w)); o = s[:n]*.7 + w[:n]*.6; f = int(.02*SR); o[:f] *= np.linspace(0, 1, f)[:, None]; return o
def boomS(): return boom(.45)[:int(.9*SR)]
def shutter():
    t = tt(.25); a = bp(rng.standard_normal(len(t)), 1500, 8000) * np.exp(-t/.015); b = np.roll(bp(rng.standard_normal(len(t)), 1000, 6000) * np.exp(-t/.02), int(.07*SR))
    return (a + b*.8) * .8
def msg():
    t = tt(.18); f = np.linspace(900, 1500, len(t)); return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t/.05) * .5
def power():
    t = tt(.6); f = np.linspace(200, 1400, len(t)); return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-((t-.3)/.2)**2) * .4
def focus():
    o = np.zeros(int(.3*SR))
    for dt in (0, .09): c = tick(3200, .4); i = int(dt*SR); o[i:i+len(c)] += c
    return o
def ripple():
    t = tt(.5); return np.sin(2*np.pi*np.cumsum(np.linspace(600, 300, len(t)))/SR) * np.exp(-t/.12) * .4
S = {'ringback': ringback, 'hangup': hangup, 'thudS': lambda: thump(.45, 55), 'crack': lambda: crack(1.0), 'crack2': lambda: crack(1.1, True),
     'shatter': shatter, 'subdrop': subdrop, 'buzz': buzz, 'paper': paper, 'flashzap': flashzap, 'typing': typing, 'assemble': assemble, 'boomS': boomS,
     'riser': lambda: riser(.68, .4), 'whooshS': lambda: whoosh(.35, 600, 6000, .5, .6, -.2, .6), 'whooshU': lambda: whoosh(.45, 500, 7000, .5, -.3, .3, .7),
     'whooshL': lambda: whoosh(.6, 200, 3000, .5, .3, -.8, .5), 'swish': lambda: whoosh(.4, 1500, 9000, .35, -.5, .5, .5), 'whip': lambda: whoosh(.3, 300, 9000, .6, .8, -.8, .55),
     'zoom': lambda: whoosh(.45, 150, 6000, .55, 0, 0, .8), 'strike': lambda: whoosh(.18, 2000, 9000, .5, -.3, .3, .3), 'fall': lambda: whoosh(.45, 4000, 300, .5, 0, 0, .85),
     'fallS': lambda: whoosh(.28, 3500, 600, .45, 0, 0, .8), 'line': lambda: whoosh(.35, 1000, 7000, .3, .3, -.3, .6), 'slide': lambda: whoosh(.6, 150, 1500, .4, -.4, .4, .5),
     'pop': lambda: pop(700, .5), 'bloop': lambda: bloop(.5), 'click': lambda: click(.4), 'tick': lambda: tick(1900, .5), 'chime': lambda: chime(1320, .5), 'ding': lambda: chime(1760, .5, .8),
     'shimmer': lambda: shimmer(.4), 'impact': lambda: impact(.8), 'boom': lambda: boom(.7), 'popper': lambda: popper(.6), 'stamp': lambda: stamp(.7), 'thump': lambda: thump(.6),
     'type': lambda: typer(9, .8, .3), 'type2': lambda: typer(5, .5, .3), 'shutter': shutter, 'msg': msg, 'power': power, 'focus': focus, 'ripple': ripple, 'ring2': lambda: ring_sfx(.3)}
fx = np.zeros((N, 2))
for t, k, g in json.load(open('ev6.json')):
    place(fx, S[k](), t, g, rv=.18 if k in ('impact', 'stamp', 'shimmer', 'chime', 'ding', 'boom', 'boomS', 'crack', 'crack2', 'shatter', 'thump') else 0)

# ---------------- music bed (120 bpm, A minor) ----------------
def music():
    L = np.zeros(N); Rr = np.zeros(N); bt = .5; t0 = 4.02
    drums = lambda t: (t0 <= t < 44.02) or (45.02 <= t < 49.27)
    DL = np.zeros(N); DR = np.zeros(N); TEND = 49.27; HIT = 49.65
    prog = [(55.0, [220, 261.63, 329.63]), (43.65, [174.61, 220, 261.63]), (65.41, [261.63, 329.63, 392]), (49.0, [196, 246.94, 293.66])]
    sc = np.ones(N); kick_t = []
    def addm(x, t, g=1.0, pan=0.0, dr=False):
        i = int(t*SR); j = min(N, i+len(x));
        if i >= N: return
        a, b = (DL, DR) if dr else (L, Rr)
        a[i:j] += x[:j-i]*g*min(1, 1-pan); b[i:j] += x[:j-i]*g*min(1, 1+pan)
    tk = tt(.4); kick = np.sin(2*np.pi*np.cumsum(48+110*np.exp(-tk*28))/SR) * np.exp(-tk/.22) + hp(rng.standard_normal(len(tk)), 3000) * np.exp(-tk/.004) * .3
    tc = tt(.25); clap = np.zeros(len(tc))
    for k in range(3): n = bp(rng.standard_normal(len(tc)), 900, 3200) * np.exp(-tc/(.012 if k < 2 else .1)); clap += np.roll(n, int(k*.009*SR))
    th = tt(.08); hat = hp(rng.standard_normal(len(th)), 7000) * np.exp(-th/.022); oh = hp(rng.standard_normal(int(.25*SR)), 6500) * np.exp(-tt(.25)/.09)
    nbeats = int((D - t0)/bt) + 1
    for b in range(nbeats):
        t = t0 + b*bt
        if not drums(t): continue
        pos = b % 4
        if pos in (0, 2) or (pos == 1 and b % 8 == 5): addm(kick, t, .95, dr=True); kick_t.append(t)
        if pos == 3 and b % 8 == 7: addm(kick, t+.25, .6, dr=True); kick_t.append(t+.25)
        if pos in (1, 3): addm(clap, t, .5, dr=True)
        for h in range(2):
            th_ = t + h*bt/2
            if th_ >= TEND: continue
            if pos == 3 and h == 1: addm(oh, th_, .16, .3, dr=True)
            else: addm(hat, th_, .14 if h else .09, -.3 if h else .3, dr=True)
    for kt in kick_t:
        i = int(kt*SR); n = min(N-i, int(.3*SR));
        if n > 0: sc[i:i+n] = np.minimum(sc[i:i+n], 1 - .65*np.exp(-np.arange(n)/SR/.1))
    # bass + pad + pluck per bar (from t0) ; pad also through the drum gaps, final chord rings to the end
    bar = 2.0; nbar = int((D - t0)/bar) + 1
    for k in range(nbar):
        tb = t0 + k*bar; bf, ch = prog[k % 4]
        if tb >= TEND: break
        for e in range(8):
            te = tb + e*.25
            if not drums(te): continue
            tn = tt(.24); ph = np.cumsum(np.full(len(tn), bf*2))/SR; saw = 2*(ph % 1) - 1
            x = lp(saw, 260) * np.exp(-tn/.16) * np.minimum(1, tn/.004); addm(x + np.sin(2*np.pi*bf*tn)*np.exp(-tn/.2)*.8, te, .55)
        pl = min(bar + .3, TEND + .2 - tb); tp = tt(pl); pad = np.zeros(len(tp))
        for f in ch:
            for dt in (-.006, .006): ph = np.cumsum(np.full(len(tp), f*(1+dt)))/SR; pad += 2*(ph % 1) - 1
        pad = lp(pad, 1300) * np.minimum(1, tp/.25) * np.minimum(1, (pl-tp)/.3)
        addm(pad, tb, .05, -.25); addm(pad, tb+.01, .05, .25)
        for s in range(16):
            ts = tb + s*.125
            if not (t0 <= ts < TEND) or (44.02 <= ts < 45.02): continue
            f = ch[s % 3]*2*(2 if s % 8 >= 6 else 1); tn = tt(.18)
            x = (np.sin(2*np.pi*f*tn) + .3*np.sin(4*np.pi*f*tn)) * np.exp(-tn/.07) * np.minimum(1, tn/.002)
            addm(x, ts, .05, .5 if s % 2 else -.5)
    # final chord at HIT ringing out, with a reverse cymbal into it
    tp = tt(2.6); fin = np.zeros(len(tp))
    for f in [110, 220, 261.63, 329.63, 440]:
        for dt in (-.005, .005): ph = np.cumsum(np.full(len(tp), f*(1+dt)))/SR; fin += 2*(ph % 1) - 1
    fin = lp(fin, 1800) * np.exp(-tp/1.1) * np.minimum(1, tp/.01); addm(fin, HIT, .07); addm(kick, HIT, 1.0, dr=True); rc = revcym(.6, 1.0); addm(rc, HIT-.6, .25, dr=True)
    # pre-drop tension (0 .. 4.02)
    tdr = tt(4.02); dr = np.sin(2*np.pi*55*tdr)*.5 + lp(rng.standard_normal(len(tdr)), 400)*.6
    dr *= (tdr/4.02)**2 * .35; addm(dr, 0, 1, dr=True)
    m = st2(L*sc + DL, Rr*sc + DR); return m
mus = music() if not NOMUSIC else np.zeros((N, 2))

# ---------------- VO ----------------
w = wave.open('vo/vo48.wav'); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float)/32768
x = ss.lfilter(*ss.butter(2, 80/(SR/2), 'high'), x); vo = np.zeros(N); i = int(O*SR); j = min(N, i+len(x)); vo[i:j] = x[:j-i]
fr = int(.02*SR); rms = np.sqrt(np.convolve(vo**2, np.ones(fr)/fr, 'same')); h = (np.convolve((rms > 0.01).astype(float), np.ones(int(.25*SR)), 'same') > 0).astype(float)
env = np.zeros(N); g = 0.0; aA = 1-np.exp(-1/(.06*SR)); aR = 1-np.exp(-1/(.35*SR))
for k in range(0, N, 48):
    g += (aA if h[k] > g else aR)*48*(h[k]-g); g = min(1, max(0, g)); env[k:k+48] = g
fx = fx/np.max(np.abs(fx)); v = vo/np.max(np.abs(vo))
if not NOMUSIC: mus = mus/np.max(np.abs(mus))
gm = 1-(1-10**(-13/20))*env; gs = 1-(1-10**(-5/20))*env
mix = mus*MUSG*gm[:, None] + fx*.62*gs[:, None] + v[:, None]*.95
mix = np.tanh(mix*1.05)/1.05; mix /= np.max(np.abs(mix))*1.05
out = 'mix6_nomusic.wav' if NOMUSIC else ('mix6.wav' if MUSG == .34 else 'mix6_lowmusic.wav')
o = wave.open(out, 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix*32767).astype('<i2').tobytes()); o.close()
print('ok', out, mix.shape)
