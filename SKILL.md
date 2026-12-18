---
name: brand-reels
description: Makes short vertical videos (reels, shorts) in the person's own brand with their own character, from idea to finished MP4 or DaVinci Resolve project. Use it when they say "set up my brand", "update my brand", "draw my character", "add another brand", "make a reel / short / video", or mention the "Brand Reels" or "My Brand" folder.
---

# brand-reels

The person fills in a folder and approves things. You do all the technical work. **Assume a beginner**: plain words, no code or file paths unless
they must open something, one question at a time, and always say what happens next.

## Where things are
Read `paths.json` next to this file: `root`, `engine`, `myBrand`, `videos`. All commands below run **in the `engine` folder**.
No `paths.json`? Brand Reels isn't installed: ask for the unzipped download and have them double-click INSTALL.cmd in it.

| | |
|---|---|
| `My Brand/` | theirs, the source of truth. Ask before changing an answer; filling an empty line they just told you is fine |
| `engine/brand-kits/<brand>/` | generated from My Brand by `import`. Only `character/character.tsx` is written by you |
| `engine/src/reel/` | the engine. Never put a brand's colour, name or logo in it |
| `Videos/EPnn/` | one video. `Videos/_kit/sfx/` = sounds they may use |

Read a reference only when its step comes up:
`references/make-a-character.md` · `script-style.md` · `episode-format.md` · `cards.md` · `worlds.md` · `visual-prompt.md` · `story-parts.md`

## Which job?
- "set up / update my brand", new logo, new colours → **A**
- "draw / change my character" → **B**
- "make a reel / video" → **C**. Check first whether a brand is set up (`node tools/reel/brand.mjs list`): if only `starter` is there, do A first.

## A. Set up or update the brand
1. `node tools/reel/brand.mjs import`. It reads My Brand, works out missing colours, checks everything and switches to the brand.
2. **FIX lines** stop it. Explain them in plain words and help:
   - No colour codes: look at the logo image, propose a main and a second colour, and write them in the form after a yes.
   - Dark logo, or a logo in a box: offer to make a light, see-through version (ffmpeg `negate` or `colorkey`, or change the SVG's fill). Keep their file and save the new one as `small.png`.
   - Form half empty: ask the missing questions one at a time and write the answers in for them. Never invent facts, a phone number or a tagline: suggest, and let them choose.
3. **LOOK lines** don't stop it. Mention only the ones that matter.
4. Character type `drawn` and still the placeholder → job B now.
5. Show the result: `node tools/reel/brand.mjs sheet` (the character in every expression; skip it for `none`) and `node tools/reel/demo.mjs`
   (a silent 12-second demo in their brand). Look at the pictures yourself first, then show them and ask for an OK on logo, colours and character.

*Another brand:* `node tools/reel/brand.mjs form "<root>/My Brand - <name>"`, fill it in, `import "<that folder>"`. Switch with `use <kit>`.

## B. The character
Every brand has its own. Follow `references/make-a-character.md`. Never copy a known character or another company's mascot: if they ask for one,
offer an original instead. Don't finish a video while the grey placeholder is still active, unless they say it's only a test.

## C. Make a video
Read the active kit's `brand.json` first. Its `script` block (language, tone, call to action, facts, never say) rules every word.

1. **Script.** Use theirs, or write one with `references/script-style.md`. Show it as short lines, one thought per line. **Stop until they approve it.**
2. **Voice.** Ask for an MP3 or WAV of exactly these lines, with a short pause after each line: their own voice, or an AI voice
   (the form's "Voice name"). Never enter passwords or keys for them. **Build nothing before the recording is there.**
3. **Start the episode** (next free number):
   ```
   node tools/reel/new-episode.mjs EP01 "Title"
   node tools/reel/analyze-vo.mjs EP01 "<voice file>" "<videos>/EP01/VO-SCRIPT.txt"
   ```
   Write `VO-SCRIPT.txt` (the spoken lines, one per line) before the second command. Keep title, script and sources of facts in `SCRIPT.md`.
   `timing.json` then has a start and end per line and an *estimated* time per word; `~` marks doubtful lines. If DaVinci Resolve Studio is connected,
   transcribe the recording there (`TranscribeAudio`) and use its word times: they are better.
4. **They described the visuals themselves?** Follow that text beat by beat (top of `references/worlds.md`). If they want to but don't know how, give them `references/visual-prompt.md`.
   **Otherwise invent this video's world.** Every video looks like its own topic; nothing is reused from the demo or an earlier video. Follow `references/worlds.md`:
   find the idea, choose between three different worlds, fill `look` in the episode file (`node tools/reel/visuals.mjs list` = used up, `visuals.mjs EP01` = check).
   You decide; don't ask them to design it. Tell them the world in two sentences, then a small table: line · what we see · what the character does.
   - **Animated worlds** (free, default): `node tools/reel/new-story.mjs EP01` gives an empty stage. Draw this video's places on it (`story-parts.md`).
   - **Picture backgrounds**: their own images, or images from a connected image tool (say the cost first), as `public/reel/ep01/worlds/<name>.png`.
5. **Fill the episode file** `src/reel/episodes/ep01.json` (`references/episode-format.md`, `cards.md`): captions, scenes, cards, sounds. `npx tsc --noEmit` must pass.
6. **Check it yourself, then show it:**
   ```
   node tools/reel/review.mjs EP01 --mp4
   ```
   Look at every tile: caption readable and not on a card or the logo, character not covering what it explains, right expression, nothing cut off.
   Fix, repeat, then show the sheet and the preview and ask what to change. They must listen to it: you can't judge sound and timing by ear.
7. **Deliver.**
   - Finished MP4: `node tools/reel/export-mp4.mjs EP01` → `Videos/EP01/EP01 final v1.mp4` (voice, sounds, optional music, about −14 LUFS).
   - DaVinci Resolve Studio connected and wanted: `node tools/reel/render-episode.mjs EP01` (separate clips, run it in the background), then
     `node tools/reel/resolve-payload.mjs EP01 build > "<videos>/EP01/clips/resolve_payload.py"` and run that file's text with the Resolve script tool.
     Later fixes: `render-episode.mjs EP01 --only MG02,CAP`, then the payload with `update`.
8. Say what they got, where it is, and anything you could not check.

## Rules
- **Own imagery per video**, invented from its script: place, things, colours, light, drawing style. The brand's colours stay in captions, cards, logo and character. Rendering refuses a repeated look.
- Captions are drawn by the engine, in the form's caption language and in that language's own script.
- **Every sound effect is used once per video**, only on a real moment. `cut-sfx.mjs` trims and refuses repeats. No sounds there: make the video without.
- Facts and numbers need a source or the person's word. No invented reviews, results or guarantees. Other companies' names as plain text only, never their logo.
- Never overwrite: new versions get `v2`, `v3`.
- A change to the brand goes into My Brand, then `import` again. Finished videos keep their old look until they are made again: say so.
- Don't change an approved character without being asked.
