---
name: ibdaa-quran-recitation-video
description: The studio's fixed pattern for Quran recitation videos - a reciter's audio clip over one still background image that we light and animate, with Haram-style audio polish (no auto-tune ever), Uthmani-script (رسم عثماني / خط مصحف المدينة) captions timed to the reciter's pauses, glowing word by word as each word is recited (no frame/box), the reciter's name as a small gold line, glowing lights and soft falling light, rendered 1080x1920. Also writes image prompts (ChatGPT) for a background that matches the verses' meaning. Use for "مقطع قرآن", "تلاوة", "صوت الحرم", "القارئ", "آيات على خلفية", "فيديو قرآن", "رسم عثماني".
---

# Quran recitation video (تلاوة + خلفية + مونتاج)

The agreed look and workflow (approved by the user 2026-12-02). Follow it every time unless the user asks otherwise.

## The look
- **Format:** 1080x1920, 30 fps, H.264 CRF 17 + AAC 256k, audio -14 LUFS / -1 dBTP.
- **Background:** one still image (user-supplied, or one we generate from a prompt). Graded: cool night shadows, warm lights, bloom on the light sources; vignette.
- **Life in the image (subtle, never busy):** bloom "breathing" (9 s cycle), slowly twinkling lights, golden light motes falling softly (the "إنارة بتتساقط في ضوء خافت"), faint light rays from the top, a slow push-in (5% over the whole clip).
- **Captions:** Uthmani text from KFGQPC Hafs data, rendered in the KFGQPC Hafs (Madinah Mushaf) font, with the ayah-number ornament at each ayah's end. One caption per reciter pause (not per ayah), max 2 lines, auto-fit size. **Text only, no frame or box** (the user rejected a gold frame: it covered the image). The whole caption appears faint, then **each word lights up with a warm gold glow exactly when the reciter says it** and stays lit. Placed in the middle of the frame where the eye sees it, over an empty part of the image (sky), never covering the main subject; a very soft darkening behind the text (no hard shape) keeps it readable.
- **Reciter name:** just the name (e.g. «محمود فتحي»), **no «القارئ» / «الشيخ»**, small Aref Ruqaa gold between two thin gold lines, 250 px under the caption box, as part of the same text block.
- **Audio:** "صوت الحرم": transparent cleanup + EQ + gentle compression + de-ess + a large stone-hall reverb (synthetic IR) + 2-pass loudness. **Never auto-tune or change pitch** on Quran.

## Steps
Work dir = scratchpad. Scripts are in `scripts/`. Fonts:
```bash
mkdir -p fonts
curl -sSL -o fonts/hafs.ttf https://raw.githubusercontent.com/thetruetruth/quran-data-kfgqpc/main/hafs/font/hafs.18.ttf
curl -sSL -o fonts/ArefRuqaa-Bold.ttf https://raw.githubusercontent.com/google/fonts/main/ofl/arefruqaa/ArefRuqaa-Bold.ttf
curl -sSL -o hafs.json https://raw.githubusercontent.com/thetruetruth/quran-data-kfgqpc/main/hafs/data/hafsData_v18.json
pip install -q opencv-python-headless   # if cv2 is missing
```
1. **Transcribe** (background, ~5 min for 5 min audio): `python3 scripts/transcribe.py in.mp3 tr.json`. Identify sura/ayah range from the text.
2. **Build `caps.json`** by hand from `hafs.json` (`sora`, `aya_no`, `aya_text`; the ayah number follows a `\xa0`). Split each ayah at the reciter's pauses (Whisper segments). Keep repeated phrases as the reciter reads them (e.g. a caption may repeat the last word of the previous one). Each item `{s, e, a, t}`; `e` = next caption's `s`. Append `'\xa0'+number` only on the fragment that ends the ayah. Check gaps Whisper missed with an RMS envelope (the recitation is often continuous; short dips ~-45 dB are breaths).
3. **Audio:** studio/mp3 source: `python3 scripts/make_ir.py ir.wav && bash scripts/haram_audio.sh in.mp3 ir.wav final.wav 0.35 -14`.
   Phone / WhatsApp voice note (Opus, hum, harsh): first `bash scripts/clean_voice.sh in.ogg clean.wav` (RNNoise model in `models/`, mix 0.6 + EQ + de-ess + exciter), then `python3 scripts/make_ir.py ir.wav --rt 3.6 --predelay 0.06 && bash scripts/haram_audio.sh clean.wav ir.wav final.wav 0.32 -14`. Always send the user a 10 s before/after.
4. **Background look:** `python3 scripts/grade_background.py bg.png look --thresh 0.7 --gain 0.45` (AI images that already glow: thresh 0.7 / gain 0.45; dark photos with small lights: thresh 0.45 / gain 1.0). `--shift N` adds mirrored sky on top if there is no room for the text. View `look/graded.png`.
5. **Word timings + captions:** `python3 scripts/word_times.py caps.json tr.json` (adds `wt` per word), then `node scripts/render_captions.js caps.json "محمود فتحي" capsdir fonts` (dim + lit PNG and word rects per caption). Fonts are embedded as base64 (file:// fonts silently fall back in setContent pages; always verify the Mushaf glyphs and the ayah ornament at 100%).
6. **Preview a still first** (render 3-6 s at a long caption and grab two frames to see the word lighting), run the text-collision/edge check, view at 100%, and send it to the user.
7. **Render:** test 3 s (`--start 64 --dur 3`), then full in the background:
   `python3 scripts/render_video.py --look look --caps caps.json --capdir capsdir --audio final.wav --out out.mp4 --cap-y 440`
   (~6x realtime on 4 CPUs: a 4:40 clip ≈ 28 min). Caption box is 940x240 at (70, cap-y), name line at cap-y+250; choose `cap-y` so the block sits in empty sky above the subject.
8. **Intro + outro (4 s each, ~10 min total):** intro = `caps_intro.json` `[{"s":0.4,"e":4,"a":0,"t":"سُورَةُ ٱلۡمُؤۡمِنُونَ","wt":[0.7,1.4]}]` (surah name lights word by word + name line), outro = `[]` (image + name, continues the motion with `--t0 <main length>`). Render both with a silent wav, `--dur 4 --zoom-total <main length>`, then join with ffmpeg: intro `fade=in:d=1.2`, `xfade` 0.6 s into main and into outro, outro `fade=out:st=1.8:d=2.2`, main audio `adelay` by intro-0.6 s.
9. Deliver the MP4 in the working dir (send with SendUserFile), then the portfolio board if asked.

## Style variants (vary every job; never repeat the last look)
- **Gold glow (Al-Mu'minun job):** `render_captions.js ... gold`, `--cap-style glow`, `--particle-mode fall`.
- **Silver moonlight (Al-Furqan job):** `render_captions.js caps.json "name" out fonts silver "سُورَةُ ٱلۡفُرۡقَانِ"` (adds `label.png` above the caption), `render_video.py --cap-style rise --particle-mode beamfall --particles 240 --rays 0 --beam x1,y1,...` (volumetric light beam from a window onto the subject; dust shines inside it). Portrait images taller than 9:16: `grade_background.py --fit-width` (extends the top with a blurred dark continuation, no cropping).
- Never crop out or remove another creator's watermark; ask the user for an own/licensed image or generate one from a prompt.

## Background image prompts (when the user wants us to create the image)
Read the verses' meaning and express it **without depicting the unseen** (no barzakh, scales, hell, paradise, angels, resurrection) and **no faces** (people only from behind / silhouette). Always: 9:16, photorealistic, cinematic night/dawn lighting with warm gold light against deep blue, floating glowing dust, and **the top 30% clean dark sky for the text**. End with an "Avoid:" line (faces, text, letters, watermarks, crowds, supernatural, oversaturation, cartoon).
Proven ideas (Surat Al-Mu'minun 97-118, regret / shortness of life / return to Allah / mercy):
1. A man from behind walking a long winding desert path toward a small glowing mosque at the horizon, footprints fading behind him (chosen, worked very well).
2. An old brass lantern on the sand, its candle almost burned out, sand drifting over it.
3. A man in sujood on a rooftop before Fajr, dawn starting on the horizon.
Write the full English prompt (scene, lighting, composition, style, avoid) ready to paste into ChatGPT.

## Checks before sending
- Every caption PNG within its box (no edge hits), no overlap between caption and name line, all diacritics visible.
- Words light up on time (spot-check 2-3 frames against the audio).
- Caption timing matches the pauses (spot-check 3-4 points).
- Audio: -14 LUFS, peak ≤ -1 dBTP, no pitch processing.
