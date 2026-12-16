# Parts for animated worlds (`src/reel/story/`)

All times are **seconds on the voice-over**. World units: ground at y = 1500 (`GROUND`). Screen: 1080 × 1920.

## Camera: `makeCam(keys, hits)` in parts.tsx
`[at, centreX, centreY, zoom, cut?]`. It glides from key to key. `true` as the 5th value = jump into this key (use at a scene cut to another place).
`hits` = `[at, strength]` screen shakes (12 small, 24 big). Zoom 0.45 = very wide, 0.9 = the place, 1.5 = a detail.

## the character: `makeActor(KEYS, project)` in actor.tsx
A key holds until the next key. Fields left out keep their last value.

| field | meaning |
|---|---|
| `at` | second |
| `x`, `y`, `w` | feet centre and width in screen px (w 250–290 far, 320–350 normal, 400–480 close) |
| `world: true` | x/y are world units, he moves with the camera |
| `move` | how he travels **from this key to the next** |
| `expr` | neutral happy laughing shocked skeptical thinking dizzy sad angry mindblown |
| `pose` | idle explain point pointL shrug thumbs cheer wave chin handsUp fly slide |
| `look` | eyes, x/y −1..1 |
| `stick: true` | teacher's pointer in his hand (turn it off again with `false`) |
| `lean` | body angle in degrees: 80 = lying flat, swimming or sliding to the right, −80 to the left |
| `jet: false` | no flames while flying: for swimming, floating, hanging, being carried (stays until `true`) |

| move | result |
|---|---|
| `stand` | holds his place; the next key places him |
| `march` | walks on the spot while the set moves |
| `walk` | walks in a straight line to the next key |
| `fly` | jet flames, lean, speed ghosts; stays hovering until another move is given |
| `slide` | follows `path` (pass a `path={fn}` to `<Host>`: it gets 0–1 and returns world x, y) |
| `fall` | drops with kicking legs; the next standing key gives a landing squash and dust |

## Tools for any place: stage.tsx (import from "./parts")
They bring depth, light and movement, but no scenery and no colours. The scenery is yours, drawn as SVG in the story file.

| Tool | Use | Key props |
|---|---|---|
| `Stage` | the whole picture: background colours top to bottom, optional floor | `id`, `back[]`, `floor [top, bottom]`, `floorY`, `cam` |
| `Layer` | scenery at a distance, moves with the camera | `cam`, `depth` 0.2 far · 1 with the character · 1.3 near the lens, `opacity` |
| `Glow` | lamp, sun, fire, screen | `x`, `y`, `r`, `ry`, `color`, `power` 0–1 |
| `Beam` | light from a window or lamp | `x`, `y`, `to [x, y]`, `w0`, `w1`, `color`, `power` |
| `Weather` | steam dust rain snow bubbles sparks leaves paper | `kind`, `t`, `color`, `n`, box `x y w h`, `amount`, `seed` |
| `Draw` | a line that draws itself: handwriting, route, crack, chart | `d`, `t`, `at`, `len`, `color`, `w`, `fill` |
| `Stamp` | a word stamped on something | `text`, `at`, `size`, `rot`, `col` |
| `CaptionScrim` | shades the caption zone; always last before `<Host>` | `color` = this world's darkest colour, `"r,g,b"` |

Helpers: `ramp(t, from, to, a, b)` (eased 0→1), `popAt(t, at)` (springy 0→1), `mixHex(a, b, k)`, `KEY` / `MONO` fonts.

## Extra cards (times = seconds from the card start)
- `Statement`: `who`, `line1`, `line2`, `line1At`, `line2At`, `verdict`, `verdictAt`, `out`
- `FollowCard`: `pressAt`
