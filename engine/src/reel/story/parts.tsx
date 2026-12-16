import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { FPS, HANDLE } from "../engine/scene";
import type { ReelSceneSpec } from "../engine/types";
import { GROUND, KEY, MONO, Stamp, mixHex, popAt, project, ramp } from "./base";
import type { Cam } from "./base";

// What every animated story needs: voice time, camera, easing. Scenery tools are in stage.tsx; the scenery itself is drawn
// in the episode's own story file, from that video's topic.
export { GROUND, KEY, MONO, Stamp, mixHex, popAt, project, ramp };
export { Beam, Draw, Glow, Layer, Stage, Weather } from "./stage";
export type { Cam };

// ---- time: a scene clip shows its window of the voice-over; handles hold the first / last frame ----
export const useStoryTime = (spec: ReelSceneSpec) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return Math.min(Math.max(spec.start + (frame - HANDLE) / fps, spec.start), spec.end - 1 / FPS);
};

// ---- camera: [at, centre x, centre y, zoom, hard cut INTO this key?]; hits: [at, strength] = screen shake ----
export type CamKey = [number, number, number, number, boolean?];
export const makeCam = (keys: CamKey[], hits: [number, number][] = []) => (t: number): Cam => {
  let i = 0;
  for (let k = 0; k < keys.length; k++) if (t >= keys[k][0]) i = k;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  const n = a === b || b[4] ? 0 : ramp(t, a[0], b[0], 0, 1, Easing.inOut(Easing.quad));
  const sh = hits.reduce((s, [at, amp]) => s + (t > at ? amp * Math.exp(-(t - at) * 6) : 0), 0);
  const z = a[3] + (b[3] - a[3]) * n;
  return { cx: a[1] + (b[1] - a[1]) * n + (Math.sin(t * 71) * sh) / z, cy: a[2] + (b[2] - a[2]) * n + (Math.cos(t * 83) * sh) / z, z };
};

// Darkens the caption zone at the top and the Reels UI zone at the bottom. Always the last thing under the character.
// `color` = the world's own darkest colour as "r,g,b", so the shade belongs to the picture (a bright world turns grey under plain black).
export const CaptionScrim: React.FC<{ color?: string }> = ({ color = "3,5,15" }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(${color},0.94) 0%, rgba(${color},0.8) 21%, rgba(${color},0) 34%, rgba(0,0,0,0) 78%, rgba(0,0,0,0.4) 100%)` }} />
);
