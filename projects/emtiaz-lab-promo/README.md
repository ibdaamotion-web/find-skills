# Emtiaz Lab — website promo (emtiazlab.com), 1080×1920, ~62 s, no music

Pipeline (all free / open source):
1. `vo/` — ElevenLabs VO from the client script; `tools/vo_edit.py` tightens it to ~59.4 s, `tools/cues.py` writes word timings to `build/timeline.json`.
2. `build/` — Three.js scene (`scene.js`) + DOM kinetic type (`index.html`, `fonts.css`). Deterministic `window.renderAt(t)`.
   `cd build && npm i three@0.170.0 @fontsource/cairo @fontsource/tajawal @fontsource/alexandria lucide-static`
3. `node tools/render.js stills|qc|sfx|full …` — Playwright + SwiftShader frame render, text-collision QC, SFX cue export, parallel H.264 render.
4. `python3 tools/sfx.py` — procedural SFX from the cue sheet, voice FX (reverse swell, echo throw, bloom), ducking, −14 LUFS / −1 dBTP.
5. Mux: `ffmpeg -i out/promo_silent.mp4 -i out/mix.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 19 -maxrate 12M -bufsize 24M -c:a aac -b:a 320k out/emtiaz_lab_promo_1080x1920.mp4`
6. Reel cover: `node tools/cover.js out/emtiaz_lab_cover_1080x1920` — `build/cover.html` reuses the film's phone, cards and chips (`cover.js`, `cover.css`), checks text collisions, writes a 1080×1920 PNG + JPG. Key content sits inside y 300–1620 so the 3:4 (Instagram grid) and 4:5 crops keep it; the logo on top shows only in the full 9:16 view.
