# Promo v5 — professional cover (1080×1920)

Rendered with the v6 Three.js engine (`deliveries/emtiazlab-promo-v6-app/source`), cover mode:
serve that source folder (`python3 -m http.server 8765`), then
`node cov7.js cover.png "$(cat cov_params.txt)" 1.5` → 1080×1920 PNG.
`coverRender()` (end of `v6.js`, `?cover`) builds the 3D phone on a podium, the 30% badge and the icon tiles,
lays out the text in a flow, and returns a text-collision report (empty = clean).
