import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { KEY, popAt, ramp } from "./base";
import { B, KIT, ON_PRIMARY, brandFile, rgba } from "../brandkit";

// MG cards (V4, alpha) for any video. Times in props are seconds from the card start.
const useSec = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps;
};

// What the company said, then a shield.
export const Statement: React.FC<{ who: string; line1: string; line2: string; line1At: number; line2At: number; verdict: string; verdictAt: number; out: number }> = ({ who, line1, line2, line1At, line2At, verdict, verdictAt, out }) => {
  const s = useSec();
  const inn = popAt(s, 0.02);
  const v = popAt(s, verdictAt);
  const o = ramp(s, out - 0.25, out, 1, 0);
  const lines: [string, number][] = [[line1, line1At], [line2, line2At]];
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <div style={{ position: "absolute", left: 100, top: 590, width: 880, height: 320, borderRadius: 36, background: "#F4F7FF", boxShadow: "0 30px 70px rgba(0,0,0,0.55)", scale: `${inn}`, transformOrigin: "50% 100%" }}>
        <div style={{ position: "absolute", left: 44, top: 30, fontFamily: KEY, fontWeight: 800, fontSize: 40, color: "#5A3FA6" }}>{who}</div>
        {lines.map(([l, at], i) => (
          <div key={l} style={{ position: "absolute", left: 44, top: 96 + i * 94, fontFamily: KEY, fontWeight: 800, fontSize: 84, letterSpacing: "-0.04em", lineHeight: 1.05, color: KIT.character.colors.outline, opacity: ramp(s, at, at + 0.12), translate: `${ramp(s, at, at + 0.25, -30, 0)}px 0` }}>{l}</div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 100, top: 940, width: 880, display: "flex", justifyContent: "center", scale: `${v}`, opacity: Math.min(1, v * 2) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22, background: "#0E5A3A", border: "7px solid #35E58B", borderRadius: 28, padding: "14px 34px", fontFamily: KEY, fontWeight: 800, fontSize: 52, color: "#E9FFF3" }}>
          <svg width={58} height={66} viewBox="0 0 58 66"><path d="M 29 4 L 54 14 V 34 Q 52 54 29 62 Q 6 54 4 34 V 14 Z" fill="#35E58B" /><path d="M 17 33 L 26 43 L 42 22" stroke="#0E5A3A" strokeWidth={7} fill="none" strokeLinecap="round" /></svg>
          {verdict}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// The brand's logo + a Follow button that gets pressed.
export const FollowCard: React.FC<{ pressAt: number }> = ({ pressAt }) => {
  const s = useSec();
  const inn = popAt(s, 0.02);
  const b = popAt(s, 0.3);
  const on = s > pressAt + 0.08;
  const press = 1 - 0.12 * Math.exp(-(((s - pressAt - 0.05) / 0.07) ** 2));
  const cur = ramp(s, pressAt - 0.5, pressAt);
  return (
    <AbsoluteFill>
      <Img src={brandFile(KIT.logo.watermark.file)} style={{ position: "absolute", left: 260, top: 600, width: 560, maxHeight: 170, objectFit: "contain", scale: `${inn}`, filter: "drop-shadow(0 8px 24px rgba(0,0,0,0.7))" }} />
      <div style={{ position: "absolute", left: 0, width: 1080, top: 780, display: "flex", justifyContent: "center", scale: `${b * press}` }}>
        <div style={{ background: on ? B.captionAnswer : B.primary, color: on ? "#0A0A0A" : ON_PRIMARY, borderRadius: 30, padding: "18px 64px", fontFamily: KEY, fontWeight: 800, fontSize: 66, letterSpacing: "-0.03em", boxShadow: `0 16px 50px ${on ? rgba(B.captionAnswer, 0.45) : rgba(B.primary, 0.6)}` }}>{on ? "Following ✓" : "Follow"}</div>
      </div>
      <svg width={90} height={100} viewBox="0 0 90 100" style={{ position: "absolute", left: 730 + (1 - cur) * 200, top: 868 + (1 - cur) * 240, opacity: cur }}><path d="M 10 6 L 10 74 L 28 58 L 42 90 L 56 84 L 42 53 L 66 51 Z" fill="#fff" stroke={KIT.character.colors.outline} strokeWidth={6} strokeLinejoin="round" /></svg>
    </AbsoluteFill>
  );
};
