"""Series-3 specs on the V1–V10 engine: script words aligned to Whisper (build3/s3.py), raw-time API of common.Spec."""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / "build3"))
from common import Spec
from s3 import V, norm
class S4(Spec):
    def __init__(self, n, theme=""):
        super().__init__(f"v{n}", theme=theme)
        v = V(n, ""); self.v = v
        self.W = [(w, t) for (w, li), t in zip(v.toks, v.raw_t)]
        self.LI = [li for _, li in v.toks]
    def at(self, phrase, n=0, after=0.0):
        p = [norm(x) for x in phrase.split()]; hits = []
        for i in range(len(self.W) - len(p) + 1):
            if all(norm(self.W[i + k][0]) == p[k] for k in range(len(p))) and self.W[i][1] >= after: hits.append(self.W[i][1])
        if len(hits) <= n: raise KeyError(f"{self.vid}: not found: {phrase}")
        return round(hits[n], 2)
    def ln(self, li): return round(next(t for (w, t), l in zip(self.W, self.LI) if l == li), 2)
    def end(self): return self.raw[-1]["e"]
    def contact(self, t, tail=2.6):
        self.TAIL = tail; self.TEND = t
        self.add(type="contact", x=540, y=1370, t0=t + 0.6, t1=self.END, items=[
            {"icon": "pin", "text": "زفتى · أول شارع أبو الحسايب<br>أمام مسجد الفخراني", "t": t + 0.6},
            {"icon": "phone", "text": "01141130500", "t": t + 1.2}])
    def outro(self, v, t, title, th, share, tb, tail=2.6):
        """End card variant v (1-10): logo, title, share, address, phone; each variant has its own layout, motion and SFX."""
        self.TAIL = tail; self.TEND = t
        self.add(type="outro", v=v, t0=t, th=th, tb=tb, ta=th + 0.9, tc=th + 1.6, t1=self.END, title=title, share=share,
                 addr="زفتى · أول شارع أبو الحسايب<br>أمام مسجد الفخراني", phone="01141130500")

    HEAVY = {"list", "chips", "steps", "dial", "counter", "timer", "mythfact", "flags", "title", "stamp"}
    def panels(self, n, seq, end_k=None, end_t=None):
        """seq: [(raw_t, panel_k), ...] in time order -> bg layers images/NN-pKK; first is the hook (cut+punch)."""
        TR = ["split", "blinds", "push", "split", "blinds"]
        ov = [l for l in self.L if l["type"] != "bg"]
        for i, (t, k) in enumerate(seq):
            s0 = self.T(t); s1 = self.T(seq[i + 1][0]) if i + 1 < len(seq) else (self.T(end_t) if end_t else 999)
            hit = lambda types: any(l["type"] in types and l.get("t0", 0) < s1 - 0.2 and (l.get("t1") or 999) > s0 + 0.2 for l in ov)
            st = dict(dark=0.74, blur=2) if hit(self.HEAVY) else dict(dark=0.86) if hit({"sticker", "hook", "source"}) else dict(dark=1.0)
            src = f"{n}-p{k:02d}"
            if i == 0: self.add(type="bg", src=src, t0=t, cut=True, zoom=[1.03, 1.2], punch=True, **st)
            else: self.add(type="bg", src=src, t0=t, tr=TR[i % len(TR)], zoom=[1.04, 1.15 if i % 2 else 1.12], **st)
        if end_k: self.add(type="bg", src=f"{n}-p{end_k:02d}", t0=end_t, tr="split", zoom=[1.04, 1.1], dark=0.4, blur=5)
    def save(self, icons=()):
        super().save(icons)
        if getattr(self, "TAIL", 0):
            import json; f = __import__("common").ROOT / f"html/{self.vid}.json"; j = json.load(open(f))
            j["dur"] = round(j["dur"] + self.TAIL, 2); te = self.T(self.TEND)
            j["captions"] = [c for c in j["captions"] if c["w"][0][1] < te - 0.05]
            for c in j["captions"]: c["end"] = min(c["end"], te)
            json.dump(j, open(f, "w"), ensure_ascii=False)
    def caps(self, maxw=4, maxc=24):
        br = [i for i in range(1, len(self.LI)) if self.LI[i] != self.LI[i - 1]]
        return self.captions(maxw, maxc, breaks=br)
if __name__ == "__main__":
    for n in sys.argv[1:]:
        s = S4(int(n)); cur = -1; out = []
        for (w, t), li in zip(s.W, s.LI):
            if li != cur: out.append(f"\n{li:2d}|"); cur = li
            out.append(f"{w}@{t:.2f}")
        print(f"== {n} end {s.end():.2f}", " ".join(out))
