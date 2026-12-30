# Moves (`A.M` inside `scenario(A)`), all take `t` and seconds

| Move | Use for | Sound cue |
|---|---|---|
| `explosion(t, at, tiles)` | hook burst; add `[at,1]` to `flashes` | `whooshBig` + `boom`, `pop` per tile |
| `orbit(t, end, [[tile, from],…])` (max 7) | "problem" ideas circling the phone, sucked in at `end` | `pop` each, `suck` + `hit` |
| `logoOut(t, a, b)` | logo jumps out of the screen | `logo` |
| `carousel(t, a, b, tiles, [[i, from, to, ringColour?],…])` | naming categories one by one | `whoosh` + `pop` per hero |
| `popOut(card, t, a, b, {x,y,s,from})` | search result, place card | `whoosh`, `ding` |
| `flyIn(card, t, a, b, {d:1/-1, x,y,s})` | filters, features, opening hours | `whoosh` (pan = side), `pop` |
| `fan(t, a, b, cards)` (max 5) | photos | `click` + `whoosh` |
| `icon(tile, t, a, b, {x,y,s,shake,ring})` | WhatsApp, call (`shake`), shop, plus | `pop`, `ring` for a call |
| `map(t, a, pinAt, b)` + screen `mapDraw(k)` | directions; lay the phone back: rotX about -.95 | `pop`s, `hit` at `pinAt` |
| `stars(t, a, b)` + screen `star2d(x,y,r)` | rating | `stars` |
| `heart(t, a, b)` | favourites | `heartbeat`, `pop` |
| `shatter(A.mkShatter('img'), t, a, b)` | "no account / no fees" card breaking | `glass` at `b` |
| `finale(t, at, tiles, badge, badgeAt)` | ending; add `[at,.75]` to `flashes`, `phoneOut:at+.1` | `riser`, `boom`, `logo`, `hit`, `tap` at `badgeAt+1.35` |

**Objects** (create once, before `return`): `A.wtile(img,.66)` rectangular tile, `A.tile(img,1)` square icon, `A.card(img,width,radius)`, `A.badgeSlab(img)`, `A.mkShatter(img)`.
An object used in two moves at the same time is drawn once, by the last call.

**Screen**: `screen(name, scrollPx, fixedHeaderPx)`, `tap(t-at, x, y)`, `type(progress, text, x,y,w,h)`. Coordinates are css px of the 412-wide screen. Free drawing: `A.X` canvas, 824×1740.

**Phone path** `[t, x,y,z, rotX,rotY,rotZ]`: y about -.6 leaves room for the headline; z from -1 (far) to 1 (near); rotY adds one `TAU` per full turn and never goes back down abruptly. Put a key .45 s after each scene start.

**Captions** `[from, to, html, kind, top]`: kind `slam` (hook word), `rise` (ending), empty = pop. `<i>` accent, classes `l xl xxl au rd gr name tag cta`, `<i data-count="15">` counts up. Leave .03-.1 s between captions so they never stack.

**Easing helpers**: `ss` smooth, `lin` linear 0-1, `eo` out, `ei` in, `eb` overshoot, `io` in-out, `mix`, `pulse(t,at,decay)`.
