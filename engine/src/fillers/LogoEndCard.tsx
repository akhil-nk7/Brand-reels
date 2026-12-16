import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { blade, colors, ease, fonts, timing } from "../brand";
import { KIT, brandFile } from "../reel/brandkit";
import { Eyebrow } from "../components/Brand";
import { Line, LineReveal } from "../components/WordReveal";

export type LogoEndCardProps = {
  readonly lines: Line[]; // two-part tagline
  readonly eyebrow: string; // city or website
  readonly phone?: string; // if set, a call pill (phone icon + number) replaces the eyebrow
};

const PhonePill: React.FC<{ number: string; at: number }> = ({ number, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [at * fps, (at + timing.chipIn) * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease.site });
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 24, padding: "18px 44px 18px 18px", borderRadius: 999, background: colors.surface, boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.10), 0 18px 40px rgba(0,0,0,0.5)", opacity: p, translate: `0px ${(1 - p) * 20}px`, scale: 0.96 + 0.04 * p }}>
      <div style={{ width: 76, height: 76, borderRadius: 38, background: colors.cyan, display: "grid", placeItems: "center" }}>
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
          <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" fill={colors.onCyan} />
        </svg>
      </div>
      <span style={{ fontFamily: fonts.sans, fontWeight: 600, fontSize: 52, color: colors.fg, letterSpacing: "0.01em", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{number}</span>
    </div>
  );
};

// End card in the site's dark brand look, using the kit's big logo
// . Dead centre, no drift on the last shot.
// 0.0 wordmark enters · 0.55 blade draws under it · 1.0 tagline lines · 1.6 eyebrow.
const BEAT = { mark: 0, blade: 0.55, lines: 1.0, eyebrow: 1.6 };

export const LogoEndCard: React.FC<LogoEndCardProps> = ({ lines, eyebrow, phone }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = (sec: number) => sec * fps;
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

  const mark = interpolate(frame, [s(BEAT.mark), s(BEAT.mark + timing.reveal)], [0, 1], { ...clamp, easing: ease.site });
  const bladeP = interpolate(frame, [s(BEAT.blade), s(BEAT.blade + timing.strike)], [0, 1], { ...clamp, easing: ease.site });

  const W = KIT.logo.endCard.width;
  return (
    <AbsoluteFill style={{ background: colors.ink, justifyContent: "center", alignItems: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ width: W, display: "flex" }}>
          <Img
            src={brandFile(KIT.logo.endCard.file)}
            style={{ width: W, height: "auto", maxHeight: 420, objectFit: "contain", opacity: mark, translate: `0px ${(1 - mark) * 28}px` }}
          />
        </div>
        <div
          style={{
            width: W * 0.62,
            height: 26,
            marginTop: 34,
            background: blade.fill,
            clipPath: blade.clip,
            transformOrigin: "left center",
            scale: `${bladeP} 1`,
          }}
        />
        <div style={{ marginTop: 70 }}>
          <LineReveal lines={lines} size={84} delay={BEAT.lines} />
        </div>
        <div style={{ marginTop: 64 }}>
          {phone ? <PhonePill number={phone} at={BEAT.eyebrow} /> : <Eyebrow text={eyebrow} at={BEAT.eyebrow} />}
        </div>
      </div>
    </AbsoluteFill>
  );
};
