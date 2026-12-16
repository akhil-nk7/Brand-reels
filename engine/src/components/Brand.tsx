import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { blade, colors, ease, fonts, radius, shadows, timing } from "../brand";
import { B, rgba } from "../reel/brandkit";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// The site's signature strike: a blue→cyan blade drawn left→right (scaleX 0→1, 0.75s, --ease).
// Place it inside a position:relative inline element. Sizes are em-based like .strike__blade.
export const Blade: React.FC<{ readonly at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [at * fps, (at + timing.strike) * fps], [0, 1], { ...clamp, easing: ease.site });
  return (
    <i
      style={{
        position: "absolute",
        left: "-4%",
        top: "38%",
        width: "108%",
        height: "0.21em",
        transformOrigin: "left center",
        scale: `${p} 1`,
        background: blade.fill,
        clipPath: blade.clip,
      }}
    />
  );
};

// Site hero eyebrow pill: dark, hairline, cyan dot, small label.
export const Eyebrow: React.FC<{ readonly text: string; readonly at: number; readonly size?: number }> = ({
  text,
  at,
  size = 40,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [at * fps, (at + timing.chipIn) * fps], [0, 1], { ...clamp, easing: ease.site });
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: size * 0.5,
        padding: `${size * 0.45}px ${size * 0.8}px`,
        borderRadius: radius.pill,
        background: colors.surface,
        boxShadow: shadows.chipDark,
        color: colors.fg2,
        fontFamily: fonts.sans,
        fontWeight: 500,
        fontSize: size,
        opacity: p,
        translate: `0px ${(1 - p) * 20}px`,
        scale: 0.96 + 0.04 * p,
      }}
    >
      <span style={{ width: size * 0.4, height: size * 0.4, borderRadius: 99, background: colors.cyan }} />
      {text}
    </div>
  );
};

// Site status chip ("Gate cleared / Mentor sign-off · Phase 03"): dark card, cyan icon tile,
// check drawn with a stroke, chip-in then a slow bob so it is never static.
export const GateChip: React.FC<{
  readonly title: string;
  readonly sub: string;
  readonly at: number;
  readonly scale?: number;
}> = ({ title, sub, at, scale = 2.4 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [at * fps, (at + timing.chipIn) * fps], [0, 1], { ...clamp, easing: ease.site });
  const draw = interpolate(frame, [(at + 0.45) * fps, (at + 0.45 + timing.draw) * fps], [0, 1], {
    ...clamp,
    easing: ease.site,
  });
  const bobT = Math.max(0, frame / fps - (at + timing.chipIn));
  const bob = -8 * scale * 0.5 * (1 - Math.cos((Math.PI * bobT) / timing.chipBob));
  const u = (n: number) => n * scale;
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: u(10),
        padding: `${u(10)}px ${u(14)}px ${u(10)}px ${u(10)}px`,
        borderRadius: u(radius.chip),
        background: colors.surface,
        boxShadow: shadows.chipDark,
        fontFamily: fonts.sans,
        opacity: p,
        translate: `0px ${(1 - p) * u(10) + bob}px`,
        scale: 0.96 + 0.04 * p,
      }}
    >
      <span
        style={{
          display: "grid",
          placeItems: "center",
          width: u(28),
          height: u(28),
          borderRadius: u(8),
          background: rgba(B.accent, 0.14),
        }}
      >
        <svg viewBox="0 0 24 24" width={u(14)} height={u(14)} fill="none">
          <path
            d="M20 6 9 17l-5-5"
            pathLength={1}
            stroke={colors.cyan}
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={1}
            strokeDashoffset={1 - draw}
          />
        </svg>
      </span>
      <span style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ color: colors.fg, fontWeight: 600, fontSize: u(14), lineHeight: 1.25 }}>{title}</span>
        <span style={{ color: colors.fg3, fontWeight: 400, fontSize: u(12), lineHeight: 1.3 }}>{sub}</span>
      </span>
    </div>
  );
};
