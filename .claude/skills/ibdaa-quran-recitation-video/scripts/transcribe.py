"""Transcribe a recitation with faster-whisper (word timestamps).
Usage: python3 transcribe.py in.mp3 tr.json
Decodes with ffmpeg to a numpy array (avoids the PyAV 'metadata_errors' crash)."""
import json, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel
src, out = sys.argv[1], sys.argv[2]
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                     capture_output=True, check=True).stdout
aud = np.frombuffer(raw, dtype=np.float32)
m = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8", cpu_threads=4)
segs, _ = m.transcribe(aud, language="ar", word_timestamps=True, vad_filter=True, beam_size=5)
res = []
for s in segs:
    res.append({"s": s.start, "e": s.end, "t": s.text, "w": [[w.start, w.end, w.word] for w in s.words]})
    print(f"{s.start:.1f}-{s.end:.1f} {s.text}", flush=True)
json.dump(res, open(out, "w"), ensure_ascii=False)
