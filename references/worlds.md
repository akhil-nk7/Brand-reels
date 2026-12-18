# Invent this video's world

Every video gets its own imagery, made from its own script. There is no house background. A viewer who sees one frame with the sound off
should be able to guess what **this** video is about, and should not confuse it with the last one.
You are the art director: decide, then show the idea. Don't ask the person to design it.

**Did the person describe the visuals** (a filled-in `visual-prompt.md`, five lines, or a few sentences)? Then that is the plan. Save it as `VISUALS.md` in the video's folder.
- Build every beat they wrote. Tell them before building if one can't be drawn in this style, and offer the nearest thing that can.
- Their times are guesses until the voice is recorded: tie each beat to its **words** and move it to the real time.
- Fill the empty lines yourself, in the same spirit and at the same energy. Don't water it down, don't add a second idea.
- At the end, go through `VISUALS.md` beat by beat against the review frames and list anything that is missing or different.

## 1. Find the idea (before any drawing)
Read the whole script and write down:
1. **The feeling** in one word (trapped, proud, late, hungry, cheated, calm).
2. **The real things** it names: people's work, tools, food, vehicles, weather, places.
3. **Its own comparison.** Many scripts contain one ("just like a doctor ..."). That is usually the best world, carried through the whole video.
4. **Where the viewer lives this.** Bus stop, shop counter, exam hall, kitchen at 6 am.

Then write **three different worlds** in one line each: one from the comparison, one from the viewer's real life, one unexpected (change the size of things,
go inside an object, turn the problem into weather, a machine, a game, a journey). Pick the one where the **main problem and the answer are both visible things
that can change**. Reject the first idea if any video on this subject would use it: glowing screens, circuit brains, floating icons, city skylines, robots, light bulbs.

| Script about | Weak: says the topic | Strong: acts it out |
|---|---|---|
| scam calls | a phone with a red warning | under water from the fish's side: a lure that speaks in your bank's voice |
| saving money | coins and a growing chart | a water tank with a dripping tap: each drip is a small daily spend, the level falls |
| exam pressure | a stack of books | a pressure cooker as big as the school: every whistle is one exam date |
| learning a language | flags and speech bubbles | a street market where you only get what you can ask for |

These show how to think. Don't reuse them.

## 2. Make it entertaining
A correct picture is not enough: a nicely drawn room where the character walks and points is boring. Plan these before drawing:
- **Cast.** 2–3 things get a face, a will and a reaction: the fake photo puts on a moustache, the pill is scared. The problem is somebody, not something.
- **Thread.** One thing runs through the whole video: a chase, a growing tower, a cable that carries the damage.
- **Travel.** Never just the next scene. The character slides, falls through the floor, is thrown, pulled in, swims there. The camera goes with it.
- **Payoffs.** Every block of 4–8 seconds ends with something breaking, falling, being caught or revealed, exactly on the keyword.
- **Surprise.** A joke or an unexpected turn at least every 10 seconds. Change of size is the cheapest: huge close-up, then tiny in a wide picture.
- **Two actions at once.** The character reacts while the world does something. If he explains, something behind him moves.
- **Silence before the big moment.** Everything stops for half a second, then it happens.
- **Callback.** The last picture is the first one, solved, with one small joke left in it.

Measure: about 10 new character actions per 10 seconds (at least 7), no pose longer than 2.5 s, 3 or more ways to travel, a new place every 15–20 s.
`visuals.mjs` counts this and refuses a calm video. `"calm": true` in `look` only when the person asks for a quiet one.
Cards are extra. If a card carries the line, the world isn't doing its work: at most one card per 15 seconds, and never two plain text cards in a row.

## 3. Write the look
In the episode JSON, before drawing. `node tools/reel/visuals.mjs list` shows the looks already used: go somewhere else.
```json
"look": {
  "idea": "the script as one picture, in one sentence",
  "place": "where it happens",
  "cast": ["two or three living things, and what each is like"],
  "thread": "what runs through the whole video",
  "objects": ["five or more real things from that place"],
  "colours": ["#......", "four or more, taken from the place and its time of day"],
  "light": "where the light comes from and what it does when the mood changes",
  "style": "how it is drawn"
}
```
- **Colours** come from the place: turmeric, wet tiles, newsprint, monsoon green. The brand's colours stay in captions, cards, logo and character.
- **Style** may change too: cut paper, ink on a notebook page, flat shapes, chalk, old map, blueprint, shadow theatre, stamps and tape, a board game, a comic page,
  stitched cloth, a cutaway drawing. Choose the one that belongs to the subject.
- **Viewpoint** too: from above on a table, side view through water, inside a pocket, along a road, up a stairwell, through a window. Not always a ground line with a sky.

`node tools/reel/visuals.mjs EP09` compares all this with earlier videos. A FIX means: change the idea, not the wording.

## 4. Act out each line
Ask: **what changes, on which word?** Use the things of this world for it, never a general symbol.

| The line | In your world |
|---|---|
| something fails | the thing that holds everything gives way: the rope frays, the milk boils over, the tide takes the steps |
| A depends on B | B is physically under, behind or inside A. Touch B and A moves |
| a list | the things are already in the room; each is picked up, lit or placed on its word |
| a number | the world counts it: steps climbed, plates stacked, days crossed off a wall calendar |
| before / after | the same place with the light, weather or order changed |
| the main idea | everything else goes quiet: one object, one light, a held second |
| a warning | the light or weather turns first, then the thing happens |
| what to do | the character does it with its hands, in this place |
| call to action | back to the first picture, now solved |

The character belongs to the place: it swims, carries, stirs, climbs, hides, queues. Its pointer and rocket flames are only for videos where they make sense
(`jet: false` = float or swim without flames).

## 5. Draw it
- Build in layers: far, middle, floor, near the lens (`Layer depth`). Put 2–3 large shapes first, then 5+ recognisable things, then small wear: stains, tape, steam, scratches.
- Fill the frame. The main thing takes at least a third of the picture, and the character stands beside it, never in front of it. No empty dark halves.
- One main light with a reason. Things near it are brighter, things near the lens darker.
- Something in the world always moves by itself: water, steam, a fan, a queue, leaves.
- Test for each place: cover the caption. Can you still tell the topic? If it could sit in another video, it isn't finished.
- Cards too: if a ready card doesn't fit, draw one from this world (a bill, a ticket, a menu, an exam paper) in the story file and register it under `@story-cards`.

## Shape of one minute
1. **0–6 s:** the idea in one wide picture; something happens before second 4.
2. Go close. The character does something with the place.
3. A change of viewpoint around 20 s and again around 35 s, inside the same world.
4. The main idea: quiet, one thing.
5. The viewer's own life.
6. What to do, then the first picture again, solved.

10–14 scenes a minute, in 2–4 places that belong together. Something moves at least every 2 seconds; the character uses at least four kinds of movement.

## Faults to look for
- Character already in the next scene's place just before a cut: its key must be exactly at the scene start.
- It slides while standing: that key needs `move: "stand"`.
- Something under the caption: keep y < 560 free. Feet stay at y ≤ 1700.
- It covers what it explains: put it beside it, eyes (`look`) towards it.

## Picture backgrounds (instead of animated ones)
The same steps 1–4. One image per scene, upright 9:16, no people, no text, no logos, an empty floor at the bottom centre where the character stands (feet at y 1570).
Write **this video's** style sentence from `look.style`, `look.light` and `look.colours` and repeat it word for word in every image request of this video. The next video gets a new one.
