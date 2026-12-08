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
