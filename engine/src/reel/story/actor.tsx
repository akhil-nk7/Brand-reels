import React from "react";
import { Easing, interpolate, spring } from "remotion";
import { Hero, HAS_CHARACTER } from "../Hero";
import { B, KIT, rgba } from "../brandkit";
import type { ReelExpr, ReelPose } from "../Hero";
import { ARM, FPS, talkAt } from "../engine/scene";

// A moving the character: one keyframed track over the whole voice-over, in seconds on the VO.
// Key i holds its position until the next key; `move` says how he travels from key i to key i+1 (over that whole gap).
// `jet: false` = "fly" without flames, for swimming, floating, hanging from a balloon.
// `lean` = body angle in degrees (80 = lying flat, swimming to the right; -80 = to the left).
// expr / pose / look switch at the key. Position is screen px (feet centre), or world px with `world: true` (projected by the camera).
export type Move = "stand" | "march" | "walk" | "fly" | "slide" | "fall";
export type ActorKey = { at: number; x?: number; y?: number; w?: number; world?: boolean; move?: Move; expr?: ReelExpr; pose?: ReelPose; look?: [number, number]; stick?: boolean; jet?: boolean; lean?: number };
export type Project = (x: number, y: number, t: number) => [number, number];
type Full = Required<ActorKey>;
const GLOW = KIT.character.colors.glow;

const fill = (keys: ActorKey[]): Full[] => {
  const out: Full[] = [];
  let p: Full = { at: 0, x: 540, y: 1570, w: 320, world: false, move: "stand", expr: "neutral", pose: "idle", look: [0, 0], stick: false, jet: true, lean: 0 };
  for (const k of keys) {
    p = { ...p, move: p.move === "fly" ? "fly" : "stand", ...k } as Full; // hovering continues until told otherwise
    out.push(p);
  }
  return out;
};

const EASE: Record<Move, (n: number) => number> = {
  stand: () => 0, // holds his place until the next key re-places him
  march: () => 0, // walks on the spot while the set moves past
  walk: Easing.linear,
  fly: Easing.inOut(Easing.cubic),
  slide: Easing.in(Easing.quad),
  fall: Easing.in(Easing.cubic),
};

export const makeActor = (raw: ActorKey[], project: Project) => {
  const keys = fill(raw);
  const idx = (t: number) => {
    let i = 0;
    for (let k = 0; k < keys.length; k++) if (t >= keys[k].at) i = k;
    return i;
  };
  const pos = (t: number, path?: (p: number) => [number, number]): [number, number, number] => {
    const i = idx(t);
    const a = keys[i];
    const b = keys[Math.min(i + 1, keys.length - 1)];
    const pr = (k: Full, at: number) => (k.world ? project(k.x, k.y, at) : ([k.x, k.y] as [number, number]));
    const n = b === a ? 0 : Math.min(1, Math.max(0, (t - a.at) / (b.at - a.at)));
    const e = EASE[a.move](n);
    if (a.move === "slide" && path) {
      const [wx, wy] = path(e);
      const [sx, sy] = project(wx, wy, t);
      return [sx, sy, a.w + (b.w - a.w) * e];
    }
    const [fromX, fromY] = pr(a, t);
    const [bx, by] = pr(b, t);
    return [fromX + (bx - fromX) * e, fromY + (by - fromY) * e, a.w + (b.w - a.w) * e];
  };

  const Actor: React.FC<{ t: number; rms: number[]; voEnd: number; path?: (p: number) => [number, number] }> = ({ t, rms, voEnd, path }) => {
    const i = idx(t);
    const cur = keys[i];
    const prev = keys[Math.max(0, i - 1)];
    const since = t - cur.at;
    const [x, y0, w] = pos(t, path);
    const [x1, y1] = pos(t - 0.05, path);
    const vx = i > 0 && since < 0.05 ? 0 : (x - x1) / 0.05; // px per second
    const vy = i > 0 && since < 0.05 ? 0 : (y0 - y1) / 0.05;
    const walking = cur.move === "march" || (cur.move === "walk" && Math.abs(vx) > 20);
    const flying = cur.move === "fly";
    const sliding = cur.move === "slide";
    const falling = cur.move === "fall";
    const grounded = !flying && !sliding && !falling;
    const step = t * 13;
    const bob = walking ? -Math.abs(Math.sin(step)) * 14 : flying ? Math.sin(t * 3.4) * 12 : 0;
    const k = cur === prev ? 1 : spring({ frame: since * FPS, fps: FPS, config: { damping: 13, mass: 0.6 } });
    const mix = (a: number, b: number) => a + (b - a) * k;
    const [cl, cr] = ARM[cur.pose];
    const [pl, pr] = ARM[prev.pose];
    const swing = walking ? Math.sin(step) * 22 : flying ? Math.sin(t * 6) * 5 : 0;
    const armL = mix(pl, cl) + (cur.pose === "pointL" ? 0 : swing);
    const armR = mix(pr, cr) - (cur.pose === "explain" || cur.pose === "point" ? Math.sin(t * 5) * 5 : swing);
    const legs: [number, number] = walking
      ? [Math.sin(step) * 30, -Math.sin(step) * 30]
      : flying
        ? [8 + Math.sin(t * 7) * 6, -8 + Math.sin(t * 7 + 1.4) * 6]
        : sliding ? [-38 + Math.sin(t * 9) * 5, -58 + Math.sin(t * 9 + 1) * 5]
          : falling ? [Math.sin(t * 26) * 34, Math.sin(t * 26 + 2) * 34] : [0, 0];
    const talk = t < voEnd ? talkAt(rms, t) : 0;
    const lean = flying ? interpolate(vx, [-1400, 1400], [-26, 26], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : walking ? (Math.sign(vx) || 1) * 4 : sliding ? -14 : falling ? Math.sin(t * 18) * 14 : 0;
    const tilt = lean + Math.sin(t * 1.7) * 1.5 + (talk - 0.3) * 2.5 + mix(prev.lean, cur.lean);
    // landing squash when he comes down from the air
    const landed = (prev.move === "fly" || prev.move === "fall" || prev.move === "slide") && grounded && cur !== prev;
    const squash = 1 - (landed ? 0.2 : 0.05) * Math.exp(-since * 7) * Math.cos(since * 24);
    const look: [number, number] = [mix(prev.look[0], cur.look[0]), mix(prev.look[1], cur.look[1])];
    const thrust = flying ? Math.min(1.5, 0.75 + Math.hypot(vx, vy) / 1300) : 0;
    const flick = 1 + Math.sin(t * 61) * 0.12 + Math.sin(t * 37) * 0.1;
    const speed = Math.hypot(vx, vy);
    const h = (w * 520) / 400;
    if (!HAS_CHARACTER) return null;
    return (
      <>
        {flying && cur.jet && speed > 700 && [1, 2, 3].map((n) => {
          const [gx, gy] = pos(t - n * 0.045, path);
          return <div key={n} style={{ position: "absolute", left: gx - w * 0.3, top: gy - h * 0.82, width: w * 0.6, height: h * 0.6, borderRadius: w * 0.16, background: GLOW, opacity: 0.2 / n, filter: "blur(10px)" }} />;
        })}
        {grounded && <div style={{ position: "absolute", left: x - w * 0.36, top: y0 - 26, width: w * 0.72, height: 48, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(0,0,0,0.65), rgba(0,0,0,0))" }} />}
        {landed && since < 0.5 && [-1, 1].map((s) => (
          <div key={s} style={{ position: "absolute", left: x + s * (w * 0.25 + since * 260) - 26, top: y0 - 30 - since * 40, width: 52, height: 34, borderRadius: "50%", background: "rgba(200,220,255,0.55)", opacity: 1 - since * 2, scale: `${1 + since * 2}` }} />
        ))}
        <div style={{
          position: "absolute", left: x - w / 2, top: y0 + bob - h, width: w, height: h, transformOrigin: flying || falling ? "50% 55%" : "50% 97%",
          transform: `scale(${2 - squash}, ${squash}) rotate(${tilt}deg)`,
          filter: `drop-shadow(0 12px 16px rgba(0,0,0,0.45)) drop-shadow(0 0 20px ${rgba(B.accent, 0.4)})`,
        }}>
          {flying && cur.jet && (
            <svg width={w} height={h} viewBox="0 0 400 520" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              {[155, 245].map((fx, n) => (
                <g key={n} transform={`translate(${fx} 496) scale(1 ${thrust * flick})`}>
                  <path d="M -24 0 Q -30 60 0 128 Q 30 60 24 0 Z" fill={GLOW} opacity={0.55} />
                  <path d="M -14 0 Q -17 42 0 84 Q 17 42 14 0 Z" fill="#E9FAFF" />
                </g>
              ))}
            </svg>
          )}
          <div style={{ position: "absolute", inset: 0 }}>
            <Hero expr={cur.expr} pose={cur.pose} talk={talk} t={t} lookX={look[0]} lookY={look[1]} armL={armL} armR={armR} legs={legs} stick={cur.stick} width={w} />
          </div>
        </div>
      </>
    );
  };
  return Actor;
};
