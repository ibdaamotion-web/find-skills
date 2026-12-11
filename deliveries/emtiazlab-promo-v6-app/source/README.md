# Emtiaz Lab — promo v6 (app explainer, 52 s, 1080×1920)

- `video.html` + `v6.js`: the whole video as a deterministic Three.js scene (`window.seek(t)` draws the frame at t seconds).
  Needs `three@0.170` next to it (`npm i three@0.170`) and the fonts folder (Cairo 700/800/900, Alexandria 700/900).
- `r6.js`: Playwright renderer. `python3 -m http.server 8765` in this folder, then
  `DSF=1.5 node r6.js f 0 1560 fr` → `fr/00000.jpg …` (1080×1920, 30 fps). `node r6.js ev` writes the SFX list `ev6.json`.
- `mix6.py` (+ `lib2.py`): synthesized SFX + music bed, VO (`vo/vo.mp3` → `vo/vo48.wav`, 48 kHz mono) at +1.5 s, ducking. `--nomusic` gives VO + SFX only.
- Mux: `ffmpeg -framerate 30 -i fr/%05d.jpg -i mix6.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:v libx264 -crf 20 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest out.mp4`
- `words.json`: word timings of the ElevenLabs VO (faster-whisper), used for every on-screen word.
- Low-music version: `python3 mix6.py --musg=0.1` → `mix6_lowmusic.wav` (music ≈ −10.6 dB vs the main mix), muxed the same way.
- Cover: `node cov8.js cover.png "$(cat cov6_params.txt)" 1.5` (page `video.html?cover6`, `coverV6()` at the end of `v6.js`) → 1080×1920 PNG; it returns a text-collision report (empty = clean) and keeps every glass shard off the text.
