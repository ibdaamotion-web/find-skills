import sys, json, wave, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel("medium", device="cpu", compute_type="int8")
for p in sys.argv[1:]:
    w = wave.open(p); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    segs, _ = m.transcribe(x, language="ar", beam_size=5, word_timestamps=True, vad_filter=False)
    out = []
    txt = []
    for s in segs:
        txt.append(f"[{s.start:5.1f}] {s.text.strip()}")
        for wd in s.words: out.append({"w": wd.word.strip(), "s": round(wd.start, 2), "e": round(wd.end, 2)})
    json.dump(out, open(p.replace(".16k.wav", ".words.json"), "w"), ensure_ascii=False)
    open(p.replace(".16k.wav", ".txt"), "w").write("\n".join(txt))
    print("=====", p); print("\n".join(txt))
