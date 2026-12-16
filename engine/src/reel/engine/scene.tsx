import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Hero, HAS_CHARACTER } from "../Hero";
import type { ReelPose } from "../Hero";
import type { ReelKey, ReelSceneSpec } from "./types";
import type { Caption } from "../../reels/CaptionBlock";
import type { ReelBeat } from "./types";
import { B, KIT, brandFile, rgba } from "../brandkit";

export const FPS = 30;
export const HANDLE = 12; // frames held at each end of a scene clip (house pipeline)

// ---------------- lip sync: per-frame RMS dB of the VO (tools/reel/analyze-vo.mjs) ----------------
export const talkAt = (rms: number[], t: number) => {
  const i = Math.round(t * FPS);
  const v = (k: number) => Math.min(1, Math.max(0, ((rms[k] ?? -90) + 40) / 26));
  return v(i) * 0.6 + v(i - 1) * 0.25 + v(i + 1) * 0.15; // light smoothing so the mouth doesn't chatter
};

const keyAt = (keys: ReelKey[], t: number) => {
  let i = 0;
  for (let k = 0; k < keys.length; k++) if (t >= keys[k].at) i = k;
  return { cur: keys[i], prev: keys[Math.max(0, i - 1)], since: t - keys[i].at };
};

export const ARM: Record<ReelPose, [number, number]> = {
  idle: [14, 14], explain: [18, 150], point: [16, 98], shrug: [105, 105], thumbs: [16, 70], cheer: [160, 160], wave: [16, 150], chin: [16, 40], handsUp: [140, 140],
  pointL: [122, 18], fly: [48, 48], slide: [152, 128],
};

export type ReelSceneProps = { ep: string; spec: ReelSceneSpec; voEnd: number; rms: number[] };

// V1 clip: the painted world (slow camera push) + the character standing in front, talking on the VO.
export const ReelEpisodeScene: React.FC<ReelSceneProps> = ({ ep, spec, voEnd, rms }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = spec.end - spec.start;
  const local = Math.min(Math.max((frame - HANDLE) / fps, 0), dur - 1 / fps); // handles hold first / last frame
  const t = spec.start + local;
  const p = local / dur;
  const s = interpolate(p, [0, 1], spec.cam.s);
  const cx = interpolate(p, [0, 1], spec.cam.x);
  const cy = interpolate(p, [0, 1], spec.cam.y);
  const { cur, prev, since } = keyAt(spec.keys, t);
  const k = since >= 0 && cur !== prev ? spring({ frame: since * fps, fps, config: { damping: 13, mass: 0.6 } }) : 1;
  const armL = ARM[prev.pose][0] + (ARM[cur.pose][0] - ARM[prev.pose][0]) * k;
  const armR = ARM[prev.pose][1] + (ARM[cur.pose][1] - ARM[prev.pose][1]) * k;
  const look = cur.look ?? [0, 0];
  const pl = prev.look ?? [0, 0];
  const lookX = pl[0] + (look[0] - pl[0]) * k;
  const lookY = pl[1] + (look[1] - pl[1]) * k;
  const talk = t < voEnd ? talkAt(rms, t) : 0;
  const settle = Math.min(1, since * 6); // squash-settle on every expression change
  const squash = 1 - 0.06 * (1 - settle) * Math.cos(since * 30);
  const enter = spring({ frame: local * fps, fps, config: { damping: 11, mass: 0.5 } }); // hop on the cut
  const W = spec.charW ?? 450;
  const X = spec.charX ?? 540;
  const Y = spec.charY ?? 1570;
  const tilt = Math.sin(t * 1.7) * 1.5 + (talk - 0.3) * 2.5;
  return (
    <AbsoluteFill style={{ background: "#05070B", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${cx}px, ${cy}px) scale(${s})`, transformOrigin: "50% 55%" }}>
        <Img src={staticFile(`reel/${ep.toLowerCase()}/worlds/${spec.world}.png`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      {/* caption legibility (top) + ground darkening (bottom) */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.12) 32%, rgba(0,0,0,0) 50%, rgba(0,0,0,0) 72%, rgba(0,0,0,0.35) 100%)" }} />
      {HAS_CHARACTER && <div style={{ position: "absolute", left: X - W * 0.34, top: Y - 26, width: W * 0.68, height: 52, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(0,0,0,0.55), rgba(0,0,0,0))", scale: `${0.9 + 0.1 * squash}` }} />}
      <div
        style={{
          position: "absolute",
          left: X - W / 2,
          top: Y - (W * 520) / 400,
          transformOrigin: "50% 100%",
          transform: `translateY(${(1 - enter) * 60}px) scale(${1 + (1 - squash) * 0.5}, ${squash}) rotate(${tilt}deg)`,
          filter: `drop-shadow(0 14px 18px rgba(0,0,0,0.35)) drop-shadow(0 0 22px ${rgba(B.accent, 0.25)})`,
        }}
      >
        <Hero expr={cur.expr} pose={cur.pose} talk={talk} t={t} lookX={lookX} lookY={lookY} armL={armL} armR={armR} width={W} />
      </div>
    </AbsoluteFill>
  );
};

export const sceneFrames = (spec: ReelSceneSpec) => Math.round((spec.end - spec.start) * FPS) + 2 * HANDLE;

// ---------------- captions (V6) ----------------
const spread = (text: string, a: number, b: number) => {
  const n = text.split(" ").filter(Boolean).length;
  return Array.from({ length: n }, (_, i) => +(n === 1 ? a : a + ((b - a) * i) / (n - 1)).toFixed(3));
};

export const beatsToCaptions = (beats: ReelBeat[]): Caption[] =>
  beats.map((b) => ({
    lead: b.lead?.[0] ?? "",
    leadTimes: b.lead ? spread(b.lead[0], b.lead[1], b.lead[2]) : [],
    keyword: b.keyword?.[0] ?? "",
    keywordAt: b.keyword ? b.keyword[1] : b.span[0],
    tail: b.tail?.[0] ?? "",
    tailTimes: b.tail ? spread(b.tail[0], b.tail[1], b.tail[2]) : [],
    from: b.span[0],
    to: b.span[1],
    tone: b.tone,
    size: b.size,
  }));

// ---------------- watermark (V2): the brand kit's small logo, top right, whole reel ----------------
export const ReelWatermark: React.FC = () => (
  <AbsoluteFill>
    <Img src={brandFile(KIT.logo.watermark.file)} style={{ position: "absolute", left: 1080 - KIT.logo.watermark.right - KIT.logo.watermark.width, top: KIT.logo.watermark.top, width: KIT.logo.watermark.width }} />
  </AbsoluteFill>
);
