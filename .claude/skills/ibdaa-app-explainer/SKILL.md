---
name: ibdaa-app-explainer
description: The studio's signature style for mobile-app videos - a realistic 3D phone flying in the air, explosive hook, glossy 3D tiles and cards, 3D logo reveal, map/pin, stars, heart and shatter effects, synthesised sound design, store badge ending and matching cover. Ready 3D engine (Three.js, free) plus sound, filmed-hook and export tools. Use for ANY app video - شرح أبلكيشن، إعلان تطبيق، فيديو تطبيق، برومو أبلكيشن، موبايل 3D، app explainer, app promo, app launch, "نفس الستايل" - vertical, square cutdowns, short ads or longer tutorials.
---

# Ibdaa app video style (3D phone)

The user approved this look on a one-minute app ad and asked for the same level on every later app job.
Do not start from zero and do not fall back to flat 2D: copy `template/` and change the content.
Client work: use the **client's** colours, logo and voice, never Ibdaa's.

## What makes the style (keep all of it)
1. **Hook in the first 3 s:** something hits, white flash, the phone bursts out with the app's tiles. Speak to the viewer directly («لو إنت من … استنّى!»).
2. **Two worlds:** dark teal "problem" sky, then on the word «خلاص!» a flash to a bright "solution" sky.
3. **Phone never stands still:** it floats, tilts, and makes a **full turn between scenes**; the screen changes during the turn.
4. **Every spoken idea has one 3D object** that comes *out of* the screen or flies in: tile, card, pill, pin, star, heart.
5. **One headline at the top, 1-2 short lines**, synced to the voice, key word in the accent colour. Never over the phone.
6. **Real app content only**, rebuilt sharp from the client's screenshots.
7. **Glossy materials:** bevelled edges, light sweep, glow, shock ring and sparks on each landing.
8. **Sound on every move, no music** unless asked. One big explosion in the opening, never two.
9. **Ending:** tiles spiral in, 3D logo bursts out, app name, one line, official store badge that gets "tapped".

## Workflow
1. Collect: app description, screen recordings/screenshots, logo (SVG best), colours, store link, final voice-over. Open the store link; if it is dead, tell the user.
2. Agree the script and which screen goes with each line. Then the voice (~60 s = 130-150 Egyptian words).
3. Transcribe the final voice with word times (`ibdaa-media-understanding`); all event times come from it.
4. `cp -r .claude/skills/ibdaa-app-explainer/template <scratchpad>/<client>` and work there. **Never commit client screens, photos, numbers or voice: this repo is public.**
   `cd` there, then `npm i --no-save three@0.188.0`, `pip install numpy scipy pillow` if missing, and `node src/build_assets.js` (makes the demo images; `project.js` then runs as is).
5. Rebuild the screens in `src/build_assets.js` (412 px wide HTML, exported 3x) and the tiles/cards; put the logo in `assets/logo.svg`.
6. Edit only `project.js`: key times `E`, screens, phone path, captions, `frame(t)`, sound `cues`. Moves: `references/moves.md`.
7. Stills first: `node run.js still 1.2 3.5 …`, view them, fix, and **send the user 1-2 frames before the full render** when a look is new.
8. Checks: `node run.js check 0 60` (text vs text/objects/edges) and `node run.js over a b` (tiles in `noOverlap`). Fix every real hit. Expected ones: the opening "slam" word over the phone.
9. `REPO=/home/user/find-skills bash build.sh out.mp4 vo.wav` (render + sound + -14 LUFS + H.264). One minute of video takes about 6 min to render on 4 cores: run it in the background. After a change, delete only the affected `frames/` numbers.
10. View frames from the exported file, then send it. Offer the cover.

## Filmed hook (optional, strongest version)
- Give the user an image prompt, then a Google Flow motion prompt (vertical, one continuous shot, people from behind looking up, something falls and hits the ground, light fills the frame, no text).
- `node run.js caps 0 117`, then `python3 hook.py clip.mp4 --hit 2.4 --at 2.6 --frames 117 --edge <dark brand hex>`. Start the 3D scene on a flash at the same second; `build.sh` swaps the frames in.
- **One continuous shot.** Jumping to a later moment makes the hero appear twice.
- Blur + dark brand tint around the edges; captions stay above the blur.
- Clip sound can be used: clean it, convert to 48 kHz 16-bit WAV, pass it as `hook_audio.wav`; then drop the `boom` cue at the hit.

## Cover
Same hook scene: hero from behind + impact, logo on top **big and clear**, white line + huge gold word («لو إنت من … / استنّى!»), same edge blur as the video. Few elements: crowded icon covers were rejected. Keep the words inside the central 3:4 area; anything above y=240 px is cut in the Instagram grid.

## Lessons already paid for
- No empty tile or question-mark tile; both sides of a tile carry the picture. The logo is always complete.
- Tiles must not overlap each other: orbit/carousel already avoid it, check after changing counts.
- Weak photos ruin it: ask for better ones or upscale (Real-ESRGAN). AI "enhancers" change faces, names and numbers: compare with the originals.
- Never invent names, numbers, features or forms. Remove private phone numbers.
- Colours look washed out if tone mapping, emissive or glass reflection is raised. Leave them.
- Dashed lines, pins or icons must not cross text on the screen.
- Same logo version everywhere; if the client's app shows two, ask which is official.
- Use the official store badge artwork.
- Reply to the user in one or two lines; show frames, don't describe them.

## Longer tutorials ("شرح")
Same engine. One chapter per task: phone turn, chapter title, slower phone (hold 3-5 s, `y` about -.6, `z` up to .7 to get close), `tap()` on each button, `type()` for typing, card lifted out for the result. Keep explosions for the opening and the end only.
