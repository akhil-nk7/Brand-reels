import React from "react";
import { AbsoluteFill } from "remotion";
import { Caption, CaptionBlock } from "./CaptionBlock";
import { reel } from "./tokens";

export type CaptionOverlayProps = {
  captions: Caption[]; // shown one after another (set `to` on each block but the last)
  y: number; // top of the block, px (above the speaker's head is ~240)
  size: number; // keyword size
};

// Transparent overlay: the reels' Z keyword caption over the talking head, several beats in sequence.
export const CaptionOverlay: React.FC<CaptionOverlayProps> = ({ captions, y, size }) => (
  <AbsoluteFill>
    {captions.map((c, i) => (
      <CaptionBlock key={i} c={c} y={c.y ?? y} ink={reel.white} size={c.size ?? size} shadow anchor="top" />
    ))}
  </AbsoluteFill>
);
