"""Shared helpers for video specs: tightened-VO time map, corrected words, auto caption chunks, layer list."""
import json, pathlib
from icons import ICONS
ROOT = pathlib.Path(__file__).resolve().parent.parent

class Spec:
    def __init__(self, vid, off=0.5, theme=""):
        self.vid, self.OFF, self.theme = vid, off, theme
        self.MAP = json.load(open(ROOT / f"vo/{vid}.map.json"))
        self.raw = json.load(open(ROOT / f"vo/{vid}.words.json"))
        self.L, self.SH, self.END = [], [], 999
    def M(self, t):
        sh = 0.0
        for c0, c1 in self.MAP["cuts"]:
            if t >= c1: sh += c1 - c0
            elif t > c0: return round(c0 - sh, 3)
        return round(t - sh, 3)
    def T(self, t): return round((t if t < 0 else self.M(t) * self.MAP.get("scale", 1)) + self.OFF, 3)
    def words(self, edits):
        """edits: {index: new | [new,...] (split, spread over the word) | None (drop, merged into previous)}"""
        W = []
        for i, x in enumerate(self.raw):
            e = edits.get(i, x["w"])
            if e is None: continue
            if isinstance(e, list):
                d = (x["e"] - x["s"]) / len(e)
                W += [(p, x["s"] + k * d) for k, p in enumerate(e)]
            else: W.append((e, x["s"]))
        self.W = W; return W
    def captions(self, maxw=4, maxc=24, breaks=()):
        caps, cur = [], []
        for i, (w, s) in enumerate(self.W):
            gap = s - self.W[i - 1][1] if i else 0
            if cur and (len(cur) >= maxw or len(" ".join(c[0] for c in cur + [(w, 0)])) > maxc or i in breaks
                        or gap > 0.9 or cur[-1][0][-1] in "،.؟!…"):
                caps.append(cur); cur = []
            cur.append((w, s))
        caps.append(cur)
        out = [{"w": [[w, self.T(s)] for w, s in c]} for c in caps]
        for a, b in zip(out, out[1:]):
            a["end"] = b["w"][0][1] if b["w"][0][1] - a["w"][-1][1] < 1.2 else a["w"][-1][1] + 0.9
        out[-1]["end"] = self.T(self.raw[-1]["e"]) + 0.4
        self.caps = out; return out
    def add(self, **k):
        for key in ("t0", "c0", "tf", "strike", "tb", "tsum", "th", "tr_", "tbig", "ta", "tl", "ts", "tc"):
            if k.get(key) is not None: k[key] = self.T(k[key])
        if k.get("t1") is not None and k["t1"] < self.END: k["t1"] = round(self.T(k["t1"]) - 0.18, 3)
        for it in k.get("items", []): it["t"] = self.T(it["t"])
        if "origins" in k: k["origins"] = [[o[0], o[1], self.T(o[2])] + o[3:] for o in k["origins"]]
        if "fast" in k: k["fast"] = [self.T(x) for x in k["fast"]]
        if "keys" in k: k["keys"] = [[self.T(a), b] for a, b in k["keys"]]
        if "words" in k: k["words"] = [w if w == "/" else [w[0], self.T(w[1])] + w[2:] for w in k["words"]]
        if "from_" in k: k["from"] = k.pop("from_")
        self.L.append(k); return k
    def shake(self, t, amp=20, d=0.45): self.SH.append([self.T(t), d, amp])
    def save(self, icons=()):
        dur = round(self.T(self.raw[-1]["e"]) + 1.3, 2)
        spec = {"dur": dur, "off": self.OFF, "theme": self.theme, "layers": self.L, "captions": self.caps,
                "shakes": self.SH, "icons": {k: ICONS[k] for k in icons},
                "imgdir": (ROOT / "images").as_uri(), "logo": (ROOT / "logo.jpg").as_uri()}
        (ROOT / "html").mkdir(exist_ok=True)
        json.dump(spec, open(ROOT / f"html/{self.vid}.json", "w"), ensure_ascii=False)
        print("ok", self.vid, dur, len(self.L), "layers", len(self.caps), "captions")
