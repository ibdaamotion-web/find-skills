"""Series-3 spec helper. Aligns the written VO script to Whisper word times (so captions show the exact
script text), maps times onto the tightened VO, and collects beats + SFX events from ONE timeline,
so every sound lands exactly on the motion it belongs to."""
import json, re, pathlib, difflib
ROOT = pathlib.Path(__file__).resolve().parent.parent
OFF = 0.5
def norm(s):
    s = re.sub(r"[ً-ْـ]", "", s)
    s = s.translate(str.maketrans("أإآىةؤئ", "ااايهوي"))
    return re.sub(r"[^ء-ي]", "", s)
def script(n):
    md = (ROOT / "SERIES-3.md").read_text(encoding="utf-8")
    sec = md.split(f"\n## {n}) ")[1]
    return sec.split("### نص الصوت\n```\n")[1].split("\n```")[0]
class V:
    def __init__(self, n, theme):
        self.n, self.vid, self.theme = n, f"v{n}", theme
        self.MAP = json.load(open(ROOT / f"vo/v{n}.map.json"))
        raw = json.load(open(ROOT / f"vo/v{n}.words.json"))
        lines = script(n).split("\n")
        self.toks = []  # (word, line index)
        for li, l in enumerate(lines):
            for w in l.split(): self.toks.append([w, li])
        # char-level alignment script <-> whisper
        sc, si = "", []
        for i, (w, _) in enumerate(self.toks):
            for ch in norm(w): sc += ch; si.append(i)
        wc, wt = "", []
        for x in raw:
            c = norm(x["w"]); L = max(len(c), 1)
            for k, ch in enumerate(c): wc += ch; wt.append(x["s"] + (x["e"] - x["s"]) * k / L)
        sm = difflib.SequenceMatcher(None, sc, wc, autojunk=False)
        cht = [None] * len(sc)
        for a, b, size in sm.get_matching_blocks():
            for k in range(size): cht[a + k] = wt[b + k]
        first = {}
        for k, i in enumerate(si):
            if i not in first and cht[k] is not None: first[i] = cht[k]
        ts = [first.get(i) for i in range(len(self.toks))]
        end = raw[-1]["e"]
        # interpolate gaps, keep monotonic
        known = [i for i, t in enumerate(ts) if t is not None]
        for i in range(len(ts)):
            if ts[i] is None:
                lo = max([k for k in known if k < i], default=None); hi = min([k for k in known if k > i], default=None)
                t0 = ts[lo] if lo is not None else 0.0; t1 = ts[hi] if hi is not None else end
                a = lo if lo is not None else -1; b = hi if hi is not None else len(ts)
                ts[i] = t0 + (t1 - t0) * (i - a) / (b - a)
        for i in range(1, len(ts)): ts[i] = max(ts[i], ts[i - 1] + 0.05)
        self.raw_t = ts; self.end_raw = end
        self.W = [[w, self.T(t), li] for (w, li), t in zip(self.toks, ts)]
        self.beats, self.sfx, self.imgs = [], [], set()
        self.dur = round(self.T(end) + 2.6, 2)
    def M(self, t):
        sh = 0.0
        for c0, c1 in self.MAP["cuts"]:
            if t >= c1 and t >= c0: sh += c1 - c0
            elif c0 < t < c1: return round(c0 - sh, 3)
        return round(t - sh, 3)
    def T(self, t): return round(self.M(t) * self.MAP.get("scale", 1) + OFF, 3)
    def at(self, phrase, n=0, after=0.0):
        """time of the first word of the n-th occurrence of phrase (normalized match) after time `after`"""
        p = [norm(x) for x in phrase.split()]; hits = []
        for i in range(len(self.W) - len(p) + 1):
            if all(norm(self.W[i + k][0]) == p[k] for k in range(len(p))) and self.W[i][1] >= after:
                hits.append(self.W[i][1])
        if len(hits) <= n: raise KeyError(f"{self.vid}: phrase not found: {phrase}")
        return hits[n]
    def line(self, li): return [w for w in self.W if w[2] == li]
    def line_t(self, li): return self.line(li)[0][1]
    def line_end(self, li):
        nxt = [w[1] for w in self.W if w[2] == li + 1]
        return nxt[0] - 0.05 if nxt else self.T(self.end_raw)
    def b(self, k, t, **kw):
        d = dict(k=k, t=round(t, 3), **kw); self.beats.append(d); return d
    def s(self, t, name, **kw): self.sfx.append([round(t, 3), name, kw])
    def captions(self, maxw=4, maxc=26):
        caps, cur = [], []
        for i, (w, t, li) in enumerate(self.W):
            if cur and (len(cur) >= maxw or len(" ".join(c[0] for c in cur + [[w]])) > maxc or li != cur[-1][2]
                        or cur[-1][0][-1] in "،.؟!…:"):
                caps.append(cur); cur = []
            cur.append([w, t, li])
        caps.append(cur)
        out = [{"w": [[w, t] for w, t, _ in c]} for c in caps]
        for a, b in zip(out, out[1:]):
            a["end"] = b["w"][0][1] if b["w"][0][1] - a["w"][-1][1] < 1.3 else a["w"][-1][1] + 0.9
        out[-1]["end"] = self.T(self.end_raw) + 0.3
        self.caps = out; return out
    def save(self):
        if not hasattr(self, "caps"): self.captions()
        self.beats.sort(key=lambda d: d["t"]); self.sfx.sort(key=lambda x: x[0])
        spec = dict(vid=self.vid, n=self.n, theme=self.theme, dur=self.dur, off=OFF, caps=self.caps, beats=self.beats,
                    sfx=self.sfx, words=[[w, t] for w, t, _ in self.W], vo_end=self.T(self.end_raw),
                    imgdir=(ROOT / "images").as_uri(), logo=(ROOT / "logo.jpg").as_uri())
        (ROOT / "html").mkdir(exist_ok=True)
        json.dump(spec, open(ROOT / f"html/{self.vid}.json", "w"), ensure_ascii=False)
        print("ok", self.vid, self.dur, "s", len(self.beats), "beats", len(self.sfx), "sfx", len(self.caps), "caps")
