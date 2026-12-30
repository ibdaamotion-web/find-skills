from faster_whisper import WhisperModel
import json
import wave,numpy as np
A=np.frombuffer(wave.open("a.wav").readframes(10**9),dtype=np.int16).astype("float32")/32768
m=WhisperModel("small",compute_type="int8")
s,_=m.transcribe(A,language="ar",word_timestamps=True)
o=[]
for x in s:
  for w in x.words: o.append((round(w.start,2),round(w.end,2),w.word.strip()))
json.dump(o,open("w.json","w"),ensure_ascii=False)
print(" ".join(f"{a}:{t}" for a,b,t in o))
