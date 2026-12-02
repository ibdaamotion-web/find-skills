"""Give every Uthmani word in caps.json a start time from Whisper word timestamps.
Usage: python3 word_times.py caps.json tr.json  -> adds "wt": [start per word] to each caption (in place).
Whisper words inside [s-0.3, e) are spread over the caption's words by index (counts often differ
slightly because of repetitions / joined words); the first word never starts before the caption."""
import json, sys
caps = json.load(open(sys.argv[1])); tr = json.load(open(sys.argv[2]))
W = [w for s in tr for w in s["w"]]
for c in caps:
    n = len(c["t"].split(" "))
    ws = [w[0] for w in W if c["s"] - 0.3 <= w[0] < c["e"]]
    if not ws: ws = [c["s"] + k * (c["e"] - c["s"]) * 0.6 / n for k in range(n)]
    m = len(ws)
    wt = [ws[min(m - 1, round(k * (m - 1) / max(1, n - 1)))] if n > 1 else ws[0] for k in range(n)]
    wt[0] = max(c["s"], min(wt[0], c["s"] + 0.3))
    for k in range(1, n): wt[k] = max(wt[k], wt[k - 1] + 0.12)
    c["wt"] = [round(x, 2) for x in wt]
json.dump(caps, open(sys.argv[1], "w"), ensure_ascii=False, indent=0)
