import React from "react";
import { B } from "../../../src/reel/brandkit";
import { Arm, Face, Leg } from "../../../src/reel/character-parts";
import { POSES } from "../../../src/reel/character-types";
import type { ReelProps } from "../../../src/reel/character-types";

// PLACEHOLDER CHARACTER. Replace this with the brand's own character before making a real video.
// Keep: the name `Character`, the ReelProps, the 400 x 520 box, feet at y 500.
// Change: everything that gives it a look (body shape, colours, clothes, hair, props, face).
const line = "#1B1B22";

export const Character: React.FC<ReelProps> = ({ expr, pose, talk, t, lookX = 0, lookY = 0, armL, armR, width = 400, legs = [0, 0], stick = false }) => {
  const p = POSES[pose];
  const breathe = Math.sin(t * 2.4) * 4;
  const left = armL ?? p.l, right = (armR ?? p.r) + (pose === "wave" ? Math.sin(t * 12) * 22 : 0);
  const limb = { fill: "#C9CBD6", line };
  return (
    <svg width={width} height={(width * 520) / 400} viewBox="0 0 400 520" style={{ overflow: "visible" }}>
      <Leg x={160} y={400} deg={legs[0]} {...limb} />
      <Leg x={240} y={400} deg={legs[1]} {...limb} />
      <g transform={`translate(0 ${breathe})`}>
        <Arm x={88} y={270} deg={left} side={-1} hand={p.lHand} stick={stick} {...limb} />
        <Arm x={312} y={270} deg={right} side={1} hand={p.rHand} stick={stick} {...limb} />
        {/* body: the dashed outline says "not designed yet" */}
        <path d="M 200 70 C 300 70 326 180 326 290 C 326 390 290 428 200 428 C 110 428 74 390 74 290 C 74 180 100 70 200 70 Z" fill="#E4E5EC" stroke={line} strokeWidth={10} strokeDasharray="30 20" strokeLinecap="round" />
        <Face expr={expr} talk={talk} t={t} lookX={lookX} lookY={lookY} x={200} y={195} size={0.95} eyes="dot" ink={line} />
        <text x={200} y={388} textAnchor="middle" fontFamily="Archivo, sans-serif" fontWeight={800} fontSize={82} fill={B.primary}>?</text>
      </g>
    </svg>
  );
};
