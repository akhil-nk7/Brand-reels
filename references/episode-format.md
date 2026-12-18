# Episode JSON (`engine/src/reel/episodes/<ep>.json`)

One file drives the whole reel: Remotion compositions, the review sheet, the renders and the Resolve manifest.
Types: `src/reel/engine/types.ts`. Working example: the demo `ep00.json` (made by `demo.mjs`). (VO starts at timeline frame 0) unless the field says `frame`.

```jsonc
{
  "id": "EP02", "title": "Problem Framing",
  "voEnd": 61.4,            // written by analyze-vo
  "vo": "EP02-VO-....mp3",  // written by analyze-vo (file in <edit>/EP02/vo/)
  "captionY": 230,
  "project": "Spring reel v1",  // optional Resolve project name; default "<EP> v1"
  "scenes": [ ... ],  "beats": [ ... ],  "mg": [ ... ],
  "endCard": { "lines": [{"text":"Tagline part one,","tone":"dim"},{"text":"part two.","tone":"cyan"}], "eyebrow": "City or website", "phone": "", "frames": 90 },
  "lightLeaks": [ { "frame": 404, "frames": 30 } ],   // on the reveal only
  "sfx": [ ... ],  "markers": [ ... ],
  "music": { "file": "C:/.../Bgm/track.mp3", "db": -13.6 }   // optional; omit to leave A4 empty
}
```

## look: this reel's own imagery (fill it first)
`idea`, `place`, `cast` (2+ living things), `thread`, `objects` (5+), `colours` (4+ #RRGGBB), `light`, `style`. Checked against earlier episodes by `tools/reel/visuals.mjs`; rendering refuses without it.
Optional: `sameWorldAs: "EP02"` (a series the person asked for).

## scenes (V1): 8–14 scenes per reel
```jsonc
{ "id": "03-framing", "world": "w03-framing", "start": 11.07, "end": 17.03,
  "cam": { "s": [1.18, 1.04], "x": [0, 0], "y": [40, -20] },
  "keys": [ { "at": 11.07, "expr": "thinking", "pose": "chin", "look": [0.6, -0.6] },
            { "at": 13.58, "expr": "mindblown", "pose": "cheer" } ] }
```
- `id` = two-digit order + slug. `world` = PNG name in `public/reel/<ep>/worlds/`.
- Scenes tile the VO with no gaps: scene N `end` = scene N+1 `start`; first `start` 0, last `end` = `voEnd`.
  Cut on a line start (from `timing.json`). One scene usually covers 1–3 caption lines (4–9 s).
- `cam`: slow push from→to over the scene. Scale 1.04–1.20; x/y ±40 px. Alternate push-in `[1.05,1.16]` and pull-out `[1.16,1.04]`; the reveal gets the biggest move.
- `keys`: first key at the scene `start`; then a key on the word that changes the mood (the KEYWORD time is the natural spot). 2–4 per scene.
  - `expr`: neutral, happy, laughing, shocked, skeptical, thinking, dizzy, sad, angry, mindblown.
  - `pose`: idle, explain, point, shrug, thumbs, cheer, wave, chin, handsUp.
  - `look` (optional): eye direction, x/y in -1..1 (point the eyes at the MG card: e.g. `[0.6, -0.5]` = up-right).
  - Match the line: hook twist → shocked/handsUp; problem → skeptical/angry/sad; reveal → mindblown/cheer; instruction → explain/point;
    win → laughing/thumbs; confusion → dizzy/shrug; CTA → wave then explain; payoff → cheer.
- `story`: the animated world of this video, e.g. `"story": "ep02"` (then `world` names its set, and `cam`/`keys` are ignored: they live in the story file). Without it, `world` is a picture.
- Optional `charX`, `charY`, `charW` move/scale the character (defaults 540, 1570, 450). Keep him low: the MG zone is y 560–1000.

## beats (V6 captions): one per script line, same order
```jsonc
{ "span": [11.07, 13.5], "lead": ["But", 11.07, 11.07], "keyword": ["MISSING", 11.3],
  "tail": ["there is only one thing,", 11.85, 12.9], "tone": "red", "size": 140 }
```
- `span` = the line's start/end from `timing.json` (end a little before the next line's start).
- `lead` / `tail`: [text, first word time, last word time]; the words in between are spread evenly. Take the times from `timing.json` `words`.
- `keyword`: [WORD IN CAPS, time it is spoken]. Every beat needs one, a word from the line.
- `tone`: white (statement), red (problem / wrong move), lime (answer / win / CTA). Optional "yellow", "blue".
- `size`: 140 default; 128–130 for 10–11 letters; 110–120 for 12–14; 150 for the one-word reveal. Never let a keyword run off the frame:
  over ~14 letters, move words into lead/tail.
- Captions are written in the brand's caption language (`script.language` in brand.json), in its own script.

## mg (V4): 5–10 cards, never two at once
```jsonc
{ "id": "02-Framing", "start": 13.58, "end": 17.0, "template": "BigWord",
  "props": { "line1": "PROBLEM", "line2": "FRAMING", "line2At": 0.76, "chips": ["WHAT","WHO","DONE"], "chipsAt": 1.2, "out": 3.4 } }
```
- `start`/`end` in VO seconds; every time inside `props` is seconds **from the card's start**. `out` ≤ end − start.
- Start a card on the keyword it illustrates; end it before the next card (gap ≥ 0.1 s).
- Templates and props: `mg-templates.md`.

## sfx (A2 / A3): 6–9 hits, every one a different sound, used once
```jsonc
{ "frame": 155, "file": "glitch.wav", "track": 2, "db": -10, "moment": "ROLE REMOVED stamp" }
```
- `frame` = timeline frame (`round(seconds × 30)`), placed on the real moment (a stamp lands, a card reveals, a message sends, a ✕, the brand, launch, end card).
- `file` = a file in `Videos/_kit/sfx`, or one made by `cut-sfx.mjs`; render-episode copies it into the episode's `sfx/`.
- `track` 3 only when it would overlap the previous hit on A2.

## markers
`{ "frame": 332, "color": "Red", "name": "03 reveal - problem framing", "note": "<the VO line>" }`. One per scene start:
Blue = hook, Red = reveal, Yellow = beats, Green = CTA, payoff and end card (end card at `frames`).
