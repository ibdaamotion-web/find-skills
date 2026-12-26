# v2: voice-over + 3 Flow clips, no music (49 s)
Same setup as `../README.md`, plus the `a/` folder from there, served on port 8766.
- Clip frames: `ffmpeg -i media/scene-N.mp4 -q:v 2 cN/%03d.jpg` (N = 1..3).
- `vo48.wav`: `ffmpeg -i media/voiceover.wav -af "highpass=f=75,equalizer=f=250:t=q:w=1.1:g=-1.5,equalizer=f=3800:t=q:w=1:g=2,highshelf=f=8000:g=1.5,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2" -ar 48000 -ac 1 vo48.wav`
- `TLN` in `dom.js` maps video time to scene time; `CH` in `mixvo.py` places each voice sentence.
- Render frames 0-1470, run `python3 mixvo.py`, then `bash finish2.sh <outdir>`.
