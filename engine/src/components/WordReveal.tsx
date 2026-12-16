import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, ease, fonts, timing, VIDEO_SCALE } from "../brand";

export type Line = {
  readonly text: string;
  readonly tone?: "dim" | "fg" | "cyan"; // site two-tone headline: dim lead-in, bright payoff
};

type Props = {
  readonly lines: Line[];
  readonly size: number;
  readonly delay?: number; // seconds
  readonly exitAt?: number; // seconds
  readonly align?: "center" | "left";
};

const toneColor = { dim: colors.fgDim, fg: colors.fg, cyan: colors.cyan } as const;

// Site entrance (@keyframes enter + [data-enter]): each line fades up 14px,
// --ease over --t-reveal, staggered 90ms. No blur, no bounce.
export const LineReveal: React.FC<Props> = ({ lines, size, delay = 0, exitAt, align = "center" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

  return (
    <div
      style={{
        fontFamily: fonts.sans,
        fontWeight: fonts.headlineWeight,
        fontSize: size,
        lineHeight: fonts.headlineLeading,
        letterSpacing: fonts.headlineTracking,
        textAlign: align,
      }}
    >
      {lines.map((line, i) => {
        const st = (delay + timing.lineOffset + i * timing.lineStagger) * fps;
        const p = interpolate(frame, [st, st + timing.reveal * fps], [0, 1], { ...clamp, easing: ease.site });
        const out =
          exitAt === undefined
            ? 0
            : interpolate(frame, [(exitAt + i * 0.05) * fps, (exitAt + i * 0.05 + timing.exit) * fps], [0, 1], {
                ...clamp,
                easing: ease.in,
              });
        return (
          <div
            key={i}
            style={{
              color: toneColor[line.tone ?? "fg"],
              opacity: p * (1 - out),
              translate: `0px ${(1 - p) * timing.enterRise * VIDEO_SCALE - out * timing.enterRise * VIDEO_SCALE}px`,
            }}
          >
            {line.text}
          </div>
        );
      })}
    </div>
  );
};
