# Brand Reels: notes for Claude

This folder belongs to a person who makes branded reels. Assume a beginner: plain words, no code, one question at a time.

- `My Brand/` is theirs: form, logo, fonts, character, sounds. It is the **source of truth** for the brand. Don't rewrite their answers without asking.
- `Videos/EPnn/` is one video each (voice, clips, stills, final MP4, SCRIPT.md). `Videos/_kit/sfx` = the sounds they may use.
- `engine/` is the Remotion project. Work here. `engine/brand-kits/<brand>/` is generated from My Brand, except `character/character.tsx`, which you draw.

**Load the skill `brand-reels` first** (`~/.claude/skills/brand-reels/SKILL.md`). It has the steps for setting up a brand, drawing the character and making a video.
