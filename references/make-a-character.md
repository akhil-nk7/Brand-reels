# Draw a character for this brand

Goal: a character that belongs to *this* brand and can act in every video: 10 expressions, 12 poses, walking, flying, talking.

## 1. Decide what it is
Read `script.characterDescription` in the kit's `brand.json` and look at every picture in `My Brand/3 Character`. If there is nothing, offer
**three short ideas** that come from what the brand does (a bakery: a loaf, a whisk, a baker's cat) and let the person choose. Then settle:
- **Shape:** one simple silhouette you'd recognise as a black shadow. Avoid a plain rounded box with a face.
- **Two or three colours**, at least one from the brand. It must stand out on the dark background.
- **One special thing** nobody else has (a scarf, a steaming lid, one odd ear).
- **Face:** big eyes with white, or simple dots. Where on the body?

It must be original: no known cartoon, film, game or company mascot, and no real person.

## 2. Draw it
Write `brand-kits/<brand>/character/character.tsx`. Start from the placeholder that is already there and delete its `PLACEHOLDER CHARACTER` comment.

Fixed, because the engine counts on it:
- exports `Character: React.FC<ReelProps>`, an SVG with `viewBox="0 0 400 520"` and `overflow: visible`
- feet on **y = 500**, body centred on **x = 200**, head top at about y 40–80 (a hat or ear may go higher)
- arms take `armL` / `armR`, legs take `legs`, the face takes `expr`, `talk`, `t`, `lookX`, `lookY`

Ready-made parts in `src/reel/character-parts.tsx` do the hard work:

| Part | Gives | Main settings |
|---|---|---|
| `Face` | brows, eyes, blink, lip-synced mouth, all 10 expressions | `x`, `y`, `size`, `gap`, `eyes` "big" / "dot", `ink`, `mouth`, `cheeks`, `brows` |
| `Arm` | arm with fist, pointing finger, thumb, open hand, pointer stick | shoulder `x`, `y`, `len`, `thick`, `fill`, `line`, `handFill` |
| `Leg` | leg that swings from the hip to the floor | hip `x`, `y`, `thick`, `shoe` |

You draw the body, clothes and the special thing with normal SVG shapes. Draw order: legs, arms, body, face, things in front.
Give it a little life of its own with `t`: a swinging tail, steam, a bouncing scarf (`Math.sin(t * 3) * 6`). Never `Math.random()`: frames must be repeatable.

Style that fits the videos: outline 8–11 px in one dark colour, flat colours, one lighter and one darker area for depth, no tiny details (it is often only 300 px wide).

## 3. Check it
```
npx tsc --noEmit
node tools/reel/brand.mjs use <brand>
node tools/reel/brand.mjs sheet
```
Open the sheet and look at every box: is the silhouette clear, do the arms start at the body in every pose (idle, wave, point, shrug), is the face readable
when sad, angry and talking, do the legs reach the floor, does anything cover the face? Fix and repeat. **Then** show it.

Ask: *"Is this your character? What should I change?"* After the yes it stays as it is, in every video.

## Pictures instead
With character type `pictures` there is nothing to draw. `neutral.png` is enough; `neutral-talk.png` (open mouth) makes it talk properly.
If the person has only one picture, offer to make the missing ones with their image tool, or to draw a moving version from it.
In the story file use position, size and expression for such a character: poses and the pointer do nothing.
