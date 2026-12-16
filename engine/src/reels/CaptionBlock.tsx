import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Words } from "./parts";
import { reel, reelFonts } from "./tokens";

export type Caption = {
  lead: string;
  keyword: string;
  tail: string;
  leadTimes: number[]; // seconds, one per lead word (from the transcript or subtitle timing)
  keywordAt: number; // keyword hard-cuts on
  tailTimes: number[];
  from?: number; // block shows from here (default: first lead word)
  to?: number; // block hard-cuts off here (default: never)
  tone: "lime" | "red" | "yellow" | "white" | "blue";
  size?: number; // per-caption keyword size (overrides the overlay's size), for long keywords
  y?: number; // per-caption block top (overrides the overlay's y), e.g. lower on a different framing
};

// The reels' Z caption (lead above left, keyword hard-cut, tail below right) for use inside cutaways.
// `ink` sets the small-line colour: dark on paper, white on dark grounds.
// `wordSpacing` (optional) opens up multi-word keywords, which the tight tracking otherwise runs together.
export const CaptionBlock: React.FC<{ c: Caption; y: number; ink: string; size?: number; shadow?: boolean; anchor?: "center" | "top"; wordSpacing?: string }> = ({ c, y, ink, size = 140, shadow = false, anchor = "center", wordSpacing }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const from = c.from ?? c.leadTimes[0] ?? c.keywordAt;
  if (t < from || (c.to !== undefined && t >= c.to)) return null;
  const small: React.CSSProperties = {
    fontFamily: reelFonts.caption,
    fontWeight: 600,
    color: ink,
    textShadow: shadow ? "0 2px 4px rgba(0,0,0,0.45), 0 3px 18px rgba(0,0,0,0.6)" : undefined,
    display: "flex",
  };
  const color = c.tone === "blue" ? reel.blue : reel[c.tone];
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: y, translate: anchor === "top" ? undefined : "0 -50%", display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
      {c.lead && (
        <div style={{ ...small, fontSize: 50, marginBottom: -4, maxWidth: 900 }}>
          <Words text={c.lead} at={c.leadTimes[0] ?? 0} times={c.leadTimes} />
        </div>
      )}
      <div
        style={{
          fontFamily: reelFonts.keyword,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1,
          letterSpacing: "-0.055em",
          wordSpacing,
          color,
          opacity: t >= c.keywordAt ? 1 : 0,
          whiteSpace: "nowrap",
          textShadow: shadow ? "0 4px 24px rgba(0,0,0,0.35)" : undefined,
        }}
      >
        {c.keyword}
      </div>
      {c.tail && (
        <div style={{ ...small, fontSize: 48, alignSelf: "flex-end", marginTop: 4 }}>
          <Words text={c.tail} at={c.tailTimes[0] ?? 0} times={c.tailTimes} />
        </div>
      )}
    </div>
  );
};

// Deterministic jitter for glitch hits.
export const jitter = (frame: number, seed: number, amp: number) => {
  const x = Math.sin(frame * 12.9898 + seed * 78.233) * 43758.5453;
  return ((x - Math.floor(x)) * 2 - 1) * amp;
};
