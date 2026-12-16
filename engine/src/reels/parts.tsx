import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, reel, reelEase, reelFonts, reelTiming } from "./tokens";

// Slow constant push-in used inside every cutaway (the reels never hold a dead frame).
export const Push: React.FC<{ children: React.ReactNode; from?: number; rate?: number; origin?: string }> = ({
  children,
  from = 1,
  rate = reelTiming.pushPerSec,
  origin = "50% 50%",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <AbsoluteFill style={{ scale: from + (frame / fps) * rate, transformOrigin: origin }}>{children}</AbsoluteFill>;
};

// Words that fade in one by one, as the reels' captions do. `at` is when the first word
// appears; `gap` is the time between words (use transcript word times via `times` when known).
export const Words: React.FC<{
  text: string;
  at: number;
  gap?: number;
  times?: number[];
  style?: React.CSSProperties;
  blur?: boolean;
}> = ({ text, at, gap = 0.22, times, style, blur = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(" ").filter(Boolean);
  return (
    <span style={{ display: "inline-flex", flexWrap: "wrap", columnGap: "0.28em", justifyContent: "inherit", ...style }}>
      {words.map((w, i) => {
        const t = times?.[i] ?? at + i * gap;
        const p = interpolate(frame, [t * fps, (t + reelTiming.wordFade) * fps], [0, 1], { ...clamp, easing: reelEase.out });
        return (
          <span key={i} style={{ opacity: p, filter: blur ? `blur(${(1 - p) * 10}px)` : undefined, translate: blur ? `0 ${(1 - p) * 12}px` : undefined }}>
            {w}
          </span>
        );
      })}
    </span>
  );
};

// macOS-style arrow cursor that glides between points (px in the 1080x1920 frame) and clicks.
export const Cursor: React.FC<{
  path: { t: number; x: number; y: number }[];
  clickAt?: number;
  size?: number;
}> = ({ path, clickAt, size = 64 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  let x = path[0].x, y = path[0].y;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i];
    if (t >= a.t) {
      const p = interpolate(t, [a.t, b.t], [0, 1], { ...clamp, easing: reelEase.inOut });
      x = a.x + (b.x - a.x) * p;
      y = a.y + (b.y - a.y) * p;
    }
  }
  const press = clickAt === undefined ? 1 : interpolate(t, [clickAt, clickAt + 0.06, clickAt + reelTiming.clickPress], [1, 0.82, 1], clamp);
  const show = interpolate(t, [path[0].t, path[0].t + 0.15], [0, 1], clamp);
  return (
    <svg
      width={size}
      height={size * 1.4}
      viewBox="0 0 20 28"
      style={{ position: "absolute", left: x, top: y, opacity: show, scale: press, transformOrigin: "0 0", filter: "drop-shadow(0 6px 10px rgba(0,0,0,.35))" }}
    >
      <path d="M1 1v21.5l5.6-5.4 3.6 8.4 3.6-1.6-3.5-8.2H18Z" fill="#111" stroke="#fff" strokeWidth={1.6} strokeLinejoin="round" />
    </svg>
  );
};

// Icon shown in a cutaway: an image in public/ (e.g. a 3D icon) or an emoji.
export const Icon: React.FC<{ src: string; size: number; style?: React.CSSProperties }> = ({ src, size, style }) =>
  /\.(png|jpe?g|webp|svg)$/i.test(src) ? (
    <Img src={staticFile(src)} style={{ width: size, height: size, objectFit: "contain", ...style }} />
  ) : (
    <div style={{ fontSize: size * 0.82, lineHeight: 1, width: size, height: size, display: "grid", placeItems: "center", ...style }}>{src}</div>
  );

// Soft floor shadow under floating objects on paper.
export const FloorShadow: React.FC<{ y: number; w: number; strength?: number }> = ({ y, w, strength = 1 }) => (
  <div
    style={{
      position: "absolute",
      left: 540 - w / 2,
      top: y,
      width: w,
      height: w * 0.16,
      borderRadius: "50%",
      background: "radial-gradient(closest-side, rgba(0,0,0,0.16), rgba(0,0,0,0))",
      opacity: strength,
    }}
  />
);

export const captionText: React.CSSProperties = {
  fontFamily: reelFonts.caption,
  fontWeight: 600,
  color: reel.white,
  letterSpacing: "-0.01em",
  textShadow: "0 2px 4px rgba(0,0,0,0.45), 0 3px 18px rgba(0,0,0,0.6)",
};
