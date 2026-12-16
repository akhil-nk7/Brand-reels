import React from "react";
import { Img } from "remotion";
import { KIT, brandFile } from "./brandkit";
import { Character } from "./character-active";
import type { ReelProps } from "./character-types";

export type { ReelExpr, ReelPose, ReelProps } from "./character-types";

// The character slot. Who appears here is decided by the brand kit in use (character.type in its brand.json):
//   "rig"     a character drawn in code, with moving arms, legs and face (the kit's character/character.tsx)
//   "images"  the brand's own pictures, one per expression
//   "none"    nobody: captions, worlds and cards only
// The brand's own pictures: one per expression, optionally one with an open mouth ("happy-talk").
// Same 400 x 520 box with the feet at the bottom, so every move (walk, fly, slide) still works. Arms and legs don't move.
const ImageCharacter: React.FC<ReelProps> = ({ expr, talk, t, width = 400, legs = [0, 0] }) => {
  const img = KIT.character.images ?? {};
  const still = img[expr] ?? img.neutral;
  const open = img[`${expr}-talk`] ?? (img[expr] ? undefined : img["neutral-talk"]);
  const src = talk > 0.18 && open ? open : still;
  const bounce = open ? 0 : talk * 0.035; // no mouth picture: it bounces with the voice instead
  return (
    <div style={{ position: "relative", width, height: (width * 520) / 400, transformOrigin: "50% 96%", transform: `rotate(${legs[0] * 0.12}deg) scale(${1 - bounce * 0.6}, ${1 + bounce + Math.sin(t * 2.4) * 0.006})` }}>
      <Img src={brandFile(src)} style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "96%", objectFit: "contain", objectPosition: "50% 100%" }} />
    </div>
  );
};

export const HAS_CHARACTER = KIT.character.type !== "none";
export const Hero: React.FC<ReelProps> = (p) => (!HAS_CHARACTER ? null : KIT.character.type === "images" ? <ImageCharacter {...p} /> : <Character {...p} />);
