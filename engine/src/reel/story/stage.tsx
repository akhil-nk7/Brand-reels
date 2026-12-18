import React from "react";
import { random } from "remotion";
import { GROUND } from "./base";
import type { Cam } from "./base";

// An EMPTY stage for any place: a kitchen, the sea floor, a courtroom, a page of a notebook, the inside of a clock.
// It brings depth, camera, light and weather, but no scenery and no colours of its own: those come from the video's topic.
// Draw the scenery as SVG inside <Layer>, in the episode's own story file.

/** The whole picture. `back` = background colours from top to bottom (any number). `floor` = [top colour, bottom colour], leave out for no floor (water, sky, space, paper). */
export const Stage: React.FC<{ id: string; back: string[]; floor?: [string, string]; floorY?: number; bare?: boolean; children?: React.ReactNode; cam: Cam }> = ({ id, back, floor, floorY = GROUND, bare, cam, children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id={`${id}-b`} x1="0" y1="0" x2="0" y2="1">{back.map((c, i) => <stop key={i} offset={back.length < 2 ? 0 : i / (back.length - 1)} stopColor={c} />)}</linearGradient>
      {floor && <linearGradient id={`${id}-f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={floor[0]} /><stop offset="1" stopColor={floor[1]} /></linearGradient>}
    </defs>
    {!bare && <rect width={1080} height={1920} fill={`url(#${id}-b)`} />}
    {!bare && floor && <Layer cam={cam}><rect x={-6000} y={floorY} width={13000} height={1600} fill={`url(#${id}-f)`} /></Layer>}
    {children}
  </svg>
);

/** Scenery at a distance. depth 1 = where the character stands, 0.2 = far away (moves little), 1.3 = in front of everything. World units: centre x 540, floor y 1500. */
export const Layer: React.FC<{ cam: Cam; depth?: number; opacity?: number; children?: React.ReactNode }> = ({ cam, depth = 1, opacity, children }) => {
  const z = Math.pow(cam.z, depth);
  return <g opacity={opacity} transform={`translate(${540 - (540 + (cam.cx - 540) * depth) * z} ${960 - (960 + (cam.cy - 960) * depth) * z}) scale(${z})`}>{children}</g>;
};

/** A soft pool of light. Lamp, sun, screen, fire, window. */
export const Glow: React.FC<{ x: number; y: number; r: number; color: string; power?: number; ry?: number }> = ({ x, y, r, color, power = 0.6, ry = r }) => {
  const id = `gl-${Math.round(x)}-${Math.round(y)}-${Math.round(r)}-${color.replace(/\W/g, "")}`;
  return <><defs><radialGradient id={id}><stop offset="0" stopColor={color} stopOpacity={power} /><stop offset="1" stopColor={color} stopOpacity={0} /></radialGradient></defs><ellipse cx={x} cy={y} rx={r} ry={ry} fill={`url(#${id})`} /></>;
};

/** A beam from a lamp or window: from (x, y) down to `to`, `w0` wide at the top, `w1` at the bottom. */
export const Beam: React.FC<{ x: number; y: number; to: [number, number]; w0?: number; w1?: number; color: string; power?: number }> = ({ x, y, to, w0 = 40, w1 = 420, color, power = 0.3 }) => {
  const id = `bm-${Math.round(x)}-${Math.round(y)}-${color.replace(/\W/g, "")}`;
  return <><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity={power} /><stop offset="1" stopColor={color} stopOpacity={0} /></linearGradient></defs><path d={`M ${x - w0 / 2} ${y} L ${x + w0 / 2} ${y} L ${to[0] + w1 / 2} ${to[1]} L ${to[0] - w1 / 2} ${to[1]} Z`} fill={`url(#${id})`} /></>;
};

type Bit = "steam" | "dust" | "rain" | "snow" | "bubbles" | "sparks" | "leaves" | "paper";
const BITS: Record<Bit, { v: number; sway: number; size: [number, number]; up: boolean }> = {
  steam: { v: 70, sway: 34, size: [22, 60], up: true }, dust: { v: 14, sway: 50, size: [2, 6], up: true }, rain: { v: 1500, sway: 0, size: [2, 4], up: false }, snow: { v: 90, sway: 40, size: [4, 11], up: false },
  bubbles: { v: 130, sway: 22, size: [6, 26], up: true }, sparks: { v: 260, sway: 60, size: [3, 8], up: true }, leaves: { v: 150, sway: 120, size: [12, 24], up: false }, paper: { v: 210, sway: 90, size: [20, 44], up: false },
};
/** Moving air: steam, dust, rain, snow, bubbles, sparks, leaves, sheets of paper. Fills the box x, y, w, h. `amount` 0..1 fades it in. */
export const Weather: React.FC<{ kind: Bit; t: number; x?: number; y?: number; w?: number; h?: number; n?: number; color: string; amount?: number; seed?: string }> = ({ kind, t, x = 0, y = 0, w = 1080, h = 1920, n = 30, color, amount = 1, seed = kind }) => {
  const b = BITS[kind];
  return (
    <g opacity={amount}>
      {Array.from({ length: n }, (_, i) => {
        const r = (k: string) => random(`${seed}${k}${i}`);
        const p = (r("p") + (t * b.v * (0.7 + r("v") * 0.6)) / h) % 1;
        const px = x + r("x") * w + Math.sin(t * (0.8 + r("s")) + i) * b.sway, py = y + (b.up ? 1 - p : p) * h;
        const s = b.size[0] + r("z") * (b.size[1] - b.size[0]), fade = Math.min(1, p * 5, (1 - p) * 4);
        if (kind === "rain") return <line key={i} x1={px} y1={py} x2={px - 8} y2={py + 60} stroke={color} strokeWidth={s} strokeLinecap="round" opacity={fade * 0.6} />;
        if (kind === "bubbles") return <circle key={i} cx={px} cy={py} r={s} fill={color} fillOpacity={0.15} stroke={color} strokeWidth={3} opacity={fade} />;
        if (kind === "leaves" || kind === "paper") return <g key={i} transform={`translate(${px} ${py}) rotate(${Math.sin(t * 2 + i) * 70 + i * 40})`} opacity={fade}>{kind === "leaves" ? <path d={`M ${-s} 0 Q 0 ${-s * 0.8} ${s} 0 Q 0 ${s * 0.8} ${-s} 0 Z`} fill={color} /> : <rect x={-s} y={-s * 1.3} width={s * 2} height={s * 2.6} rx={3} fill={color} />}</g>;
        return <circle key={i} cx={px} cy={py} r={s * (kind === "steam" ? 0.6 + p * 1.2 : 1)} fill={color} opacity={fade * (kind === "steam" ? 0.14 : 0.75)} />;
      })}
    </g>
  );
};

/** A line that draws itself between `at` and `at + len` (handwriting, a route, a chart, a crack). */
export const Draw: React.FC<{ d: string; t: number; at: number; len?: number; color: string; w?: number; fill?: string }> = ({ d, t, at, len = 0.8, color, w = 10, fill }) => {
  const k = Math.min(1, Math.max(0, (t - at) / len));
  if (k <= 0) return null;
  return <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} stroke={color} strokeWidth={w} fill={k >= 1 && fill ? fill : "none"} strokeLinecap="round" strokeLinejoin="round" />;
};
