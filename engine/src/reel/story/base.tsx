import React from "react";
import { Easing, interpolate } from "remotion";
import { reelFonts } from "../../reels/tokens";
import { fonts } from "../../brand";
import { B } from "../brandkit";

// Colours, easing and camera maths shared by every animated story.
export const C = {
  sky0: "#070C24", sky1: "#101E52", sky2: "#2C46A6", line: "#070C22",
  az: "#2F4F8F", azHi: "#4C74C4", azLo: "#1E3361", azGlow: "#3FA9FF",
  me: "#5A3FA6", meHi: "#8562DE", meLo: "#38246F", meGlow: "#A27BFF",
  red: "#FF3B4E", redDk: "#7A1526", green: "#35E58B", lime: B.captionAnswer, cyan: B.accent, amber: "#FFB547", white: "#F4F7FF",
} as const;
export const GROUND = 1500;

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ramp = (t: number, a: number, b: number, from = 0, to = 1, easing: (n: number) => number = Easing.inOut(Easing.cubic)) => interpolate(t, [a, b], [from, to], { ...cl, easing });
export const popAt = (t: number, at: number) => {
  const s = t - at;
  return s <= 0 ? 0 : 1 - Math.exp(-s * 11) * Math.cos(s * 19);
};
export const mixHex = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * Math.min(1, Math.max(0, k)))).join(",")})`;
};
export const KEY = reelFonts.keyword;
export const MONO = fonts.mono;

export type Cam = { cx: number; cy: number; z: number };
export const project = (cam: Cam) => (x: number, y: number): [number, number] => [540 + (x - cam.cx) * cam.z, 960 + (y - cam.cy) * cam.z];

export const Stamp: React.FC<{ x: number; y: number; text: string; t: number; at: number; col?: string; size?: number; rot?: number }> = ({ x, y, text, t, at, col = C.red, size = 84, rot = -8 }) => {
  if (t < at) return null;
  const k = ramp(t, at, at + 0.16);
  const w = text.length * size * 0.62 + 60;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${2.1 - 1.1 * k})`} opacity={k}>
      <rect x={-w / 2} y={-size * 0.72} width={w} height={size * 1.44} rx={18} fill="rgba(8,10,28,0.88)" stroke={col} strokeWidth={10} />
      <text textAnchor="middle" y={size * 0.35} fontFamily={KEY} fontWeight={800} fontSize={size} letterSpacing="1" fill={col}>{text}</text>
    </g>
  );
};
