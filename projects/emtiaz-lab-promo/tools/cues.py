"""words.json (VO time) -> build/timeline.json (film time) used by the visuals and the SFX mix."""
import json, sys, subprocess, numpy as np
PRE, DUR, FPS = 0.60, 62.0, 30
words, vo, out = sys.argv[1:4]
d = json.load(open(words, encoding="utf-8"))
W = [[round(w["s"] + PRE, 3), round(w["e"] + PRE, 3)] for w in d["words"]]
SR = 16000
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", vo, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
def dip(a, b):  # VO-time window -> film time of the quietest 20 ms
    hop = int(0.02 * SR); seg = x[int(a * SR):int(b * SR)]
    e = [np.mean(seg[i:i + hop] ** 2) for i in range(0, len(seg) - hop, hop)]
    return round(a + np.argmin(e) * 0.02 + PRE, 3)
s, e = d["words"][11]["s"], d["words"][11]["e"]
lab = dip(s + 0.45, e - 0.12)
json.dump({"pre": PRE, "dur": DUR, "fps": FPS, "vo_dur": d["duration"], "w": W, "lab1": lab, "text": [w["w"] for w in d["words"]]},
          open(out, "w", encoding="utf-8"), ensure_ascii=False)
print("lab1", lab, "last word end", W[-1][1])
