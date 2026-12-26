# v3: real photo scenes (49 s)
Replaces the 3D cartoon props with photo cut-outs from `media/`. Voice, timing and sound are the same as `../v2-voiceover`.
- `ph.js` draws the hook, cake, gift and candle scenes; `dom.js` holds the text, tube, heart and calendar scenes.
- Needs the Cairo woff2 files from `../README.md` and the clip frames `c1..c3` from `../v2-voiceover/README.md`. Serve on port 8767, render with `r.js`.
- `prep/` holds the scripts that enlarged and cut the photos (paths point to the original work folder).
