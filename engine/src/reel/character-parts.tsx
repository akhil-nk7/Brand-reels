import React from "react";
import type { ReelExpr, HandKind } from "./character-types";

// Ready-made limbs and face for drawing a new brand character (brand-kits/<name>/character/character.tsx).
// They already handle every expression, pose, blink and the lip sync, so a new character only needs its own body.
// `line` = outline colour. Everything is SVG inside the 400 x 520 character box.

const Hand: React.FC<{ kind: HandKind; turn: number; fill: string; line: string; r: number }> = ({ kind, turn, fill, line, r }) => {
  const finger = (x: number, y: number, h: number, rot = 0) => <rect x={x} y={y} width={r * 0.62} height={h} rx={r * 0.31} fill={fill} stroke={line} strokeWidth={5} transform={`rotate(${rot})`} />;
  return (
    <g transform={kind === "point" ? undefined : `rotate(${turn})`}>
      {kind === "open" && <>{finger(-r, -r * 1.85, r * 1.2, -18)}{finger(-r * 0.31, -r * 2.05, r * 1.3)}{finger(r * 0.38, -r * 1.85, r * 1.2, 18)}</>}
      {kind === "thumb" && finger(-r * 0.31, -r * 2.5, r * 1.8)}
      {kind === "point" && finger(-r * 0.31, r * 0.4, r * 1.8)}
      <circle r={r} fill={fill} stroke={line} strokeWidth={6} />
    </g>
  );
};

/** One arm from the shoulder (x, y). `deg` comes from the engine: 0 = hanging down, 90 = straight out, 150 = up. side -1 = left on screen. */
export const Arm: React.FC<{ x: number; y: number; deg: number; side: -1 | 1; hand?: HandKind; stick?: boolean; fill: string; line: string; handFill?: string; len?: number; thick?: number }> = ({ x, y, deg, side, hand = "fist", stick, fill, line, handFill = fill, len = 100, thick = 30 }) => (
  <g transform={`translate(${x} ${y}) rotate(${side * -deg})`}>
    <rect x={-thick / 2} y={-thick / 2} width={thick} height={len + thick / 2} rx={thick / 2} fill={fill} stroke={line} strokeWidth={8} />
    <g transform={`translate(0 ${len})`}>
      {stick && hand === "point" && <rect x={-5} y={10} width={10} height={175} rx={5} fill="#F4E3B8" stroke={line} strokeWidth={5} />}
      <Hand kind={hand} turn={side * deg} fill={handFill} line={line} r={thick * 0.56} />
    </g>
  </g>
);

/** One leg from the hip (x, y) down to the floor. `deg` = the engine's swing (legs[0] left, legs[1] right). `shoe` adds a foot. */
export const Leg: React.FC<{ x: number; y: number; deg: number; fill: string; line: string; thick?: number; shoe?: string }> = ({ x, y, deg, fill, line, thick = 38, shoe }) => (
  <g transform={`rotate(${deg} ${x} ${y})`}>
    <rect x={x - thick / 2} y={y - 10} width={thick} height={500 - y + (shoe ? -4 : 10)} rx={thick * 0.42} fill={fill} stroke={line} strokeWidth={8} />
    {shoe && <path d={`M ${x - thick * 0.75} 500 q 0 ${-thick * 0.75} ${thick * 0.75} ${-thick * 0.75} q ${thick * 0.95} 0 ${thick * 0.95} ${thick * 0.75} Z`} fill={shoe} stroke={line} strokeWidth={7} strokeLinejoin="round" />}
  </g>
);

/** Blinks about every 3 seconds. */
export const blinkAt = (t: number) => {
  const p = (t + 0.7) % 3.2;
  return p < 0.13 ? Math.sin((p / 0.13) * Math.PI) : 0;
};

const BROW: Record<ReelExpr, [number, number, number, number]> = {
  // left height, left angle, right height, right angle
  neutral: [0, 0, 0, 0], happy: [-6, -4, -6, 4], laughing: [-8, -10, -8, 10], shocked: [-18, -4, -18, 4], skeptical: [5, 8, -16, 12],
  thinking: [-10, -12, -2, 4], dizzy: [-6, 10, -6, -10], sad: [-6, -20, -6, 20], angry: [8, 22, 8, -22], mindblown: [-22, -6, -22, 6],
};

type FaceProps = {
  expr: ReelExpr; talk: number; t: number; lookX?: number; lookY?: number;
  /** middle of the face */ x: number; y: number;
  /** 1 = face about 190 px wide */ size?: number;
  /** distance between the eyes */ gap?: number;
  /** "big" = white eyes with pupils, "dot" = simple filled eyes */ eyes?: "big" | "dot";
  /** eyes, brows and mouth outline */ ink: string;
  /** inside of the open mouth */ mouth?: string;
  tongue?: string; brows?: boolean; cheeks?: string;
};

/** The whole face: brows, eyes, lip-synced mouth, for all ten expressions. */
export const Face: React.FC<FaceProps> = ({ expr, talk, t, lookX = 0, lookY = 0, x, y, size = 1, gap = 100, eyes = "big", ink, mouth = ink, tongue = "#FF6B7A", brows = true, cheeks }) => {
  const wide = expr === "shocked" || expr === "mindblown";
  const blink = expr === "laughing" || expr === "dizzy" ? 0 : blinkAt(t);
  const eye = (side: -1 | 1) => {
    const cx = (side * gap) / 2;
    if (expr === "laughing" || (expr === "happy" && blink > 0.95)) return <path key={side} d={`M ${cx - 22} 8 Q ${cx} -22 ${cx + 22} 8`} stroke={ink} strokeWidth={10} fill="none" strokeLinecap="round" />;
    if (expr === "dizzy") return <path key={side} d="M 0 -4 a 4 4 0 1 1 -4 4 a 10 10 0 1 1 10 10 a 18 18 0 1 1 -18 -18" transform={`translate(${cx} 0) rotate(${t * 540 * side})`} stroke={ink} strokeWidth={7} fill="none" strokeLinecap="round" />;
    const lid = expr === "skeptical" && side < 0 ? 0.45 : expr === "angry" ? 0.25 : expr === "sad" ? 0.2 : 0;
    const open = Math.max(0.08, 1 - blink) * (1 - lid * (eyes === "dot" ? 0.8 : 0.9));
    const px = lookX * (eyes === "dot" ? 7 : 10), py = lookY * 8 + (expr === "thinking" ? -10 : 0);
    if (eyes === "dot") return <g key={side} transform={`translate(${cx + px} ${py * 0.6}) scale(1 ${open})`}><ellipse rx={wide ? 17 : 14} ry={wide ? 22 : 18} fill={ink} /><circle cx={5} cy={-7} r={5} fill="#FFFFFF" /></g>;
    return (
      <g key={side} transform={`translate(${cx} 0) scale(1 ${open})`}>
        <ellipse rx={wide ? 33 : 29} ry={wide ? 38 : 33} fill="#FFFFFF" stroke={ink} strokeWidth={6} />
        <circle cx={px} cy={py} r={wide ? 11 : 15} fill={ink} /><circle cx={px + 5} cy={py - 6} r={5} fill="#FFFFFF" />
      </g>
    );
  };
  const line = (d: string, w = 8) => <path d={d} stroke={ink} strokeWidth={w} fill="none" strokeLinecap="round" />;
  const h = 8 + talk * 34, wd = (expr === "angry" ? 28 : 18) + talk * 11 + Math.sin(t * 23) * 2;
  const mouths: Record<ReelExpr, React.ReactNode> = {
    neutral: line("M -18 0 Q 0 12 18 0"), happy: line("M -26 -4 Q 0 24 26 -4", 9), laughing: <path d="M -32 -8 Q 0 46 32 -8 Z" fill={mouth} stroke={ink} strokeWidth={6} strokeLinejoin="round" />,
    shocked: <ellipse cy={6} rx={14} ry={19} fill={mouth} stroke={ink} strokeWidth={5} />, mindblown: <ellipse cy={8} rx={18} ry={23} fill={mouth} stroke={ink} strokeWidth={5} />,
    skeptical: line("M -22 6 Q 6 2 24 -8"), thinking: line("M -14 4 Q 0 -2 14 6"), dizzy: line("M -26 4 q 9 -10 17 0 t 17 0 t 17 0", 7), sad: line("M -22 12 Q 0 -8 22 12"), angry: line("M -24 8 L 24 2", 9),
  };
  const b = BROW[expr];
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {cheeks && [-1, 1].map((s) => <ellipse key={s} cx={s * (gap / 2 + 30)} cy={36} rx={17} ry={10} fill={cheeks} opacity={0.6} />)}
      {brows && [0, 1].map((i) => <rect key={i} x={-23} y={-5} width={46} height={10} rx={5} fill={ink} transform={`translate(${(i ? 1 : -1) * gap * 0.5} ${(eyes === "dot" ? -38 : -50) + b[i * 2]}) rotate(${b[i * 2 + 1]})`} />)}
      {eye(-1)}{eye(1)}
      <g transform="translate(0 56)">
        {talk > 0.12 ? (
          <><ellipse cy={2} rx={wd} ry={h / 2 + 3} fill={mouth} stroke={ink} strokeWidth={5} />{talk > 0.45 && <ellipse cy={2 + h * 0.3} rx={wd * 0.55} ry={h * 0.15} fill={tongue} />}</>
        ) : mouths[expr]}
      </g>
    </g>
  );
};
