import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { reel, reelFonts } from "../../reels/tokens";
import { fonts } from "../../brand";
import { B, KIT, ON_PRIMARY, brandFile, rgba } from "../brandkit";

// MG template library for reels (V4, ProRes 4444 alpha, 1080x1920).
// Every time prop is in seconds from the clip start. `out` = when the card fades out (seconds).
// Layout zone: between the captions (top ~230-560) and the character (feet at 1570, head ~990). MID = 750 is its centre.
// Catalog with props and when to use each: skill references/mg-templates.md.

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const MID = 750;
const useLocal = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { frame, fps, sec: frame / fps };
};
const pop = (frame: number, fps: number, at: number) => spring({ frame: frame - at * fps, fps, config: { damping: 12, mass: 0.55 } });
const fadeOut = (sec: number, out: number | undefined, len = 0.28) => (out === undefined ? 1 : interpolate(sec, [out - len, out], [1, 0], clamp));
const card: React.CSSProperties = { background: "#FFFFFF", borderRadius: 34, boxShadow: `0 30px 60px rgba(0,0,0,0.45), 0 0 0 3px ${rgba(KIT.character.colors.outline, 0.9)}`, fontFamily: fonts.sans };
const RED = B.captionProblem;
const LIME = B.captionAnswer;
const CYAN = B.accent;

// 1. StampCard: a white card (job post, offer, degree, resume) that gets a big rubber stamp. Hooks, "X is dead/gone".
export const StampCard: React.FC<{ icon: string; title: string; subtitle: string; stamp: string; stampAt: number; out?: number; stampColor?: string }> = ({ icon, title, subtitle, stamp, stampAt, out, stampColor = RED }) => {
  const { frame, fps, sec } = useLocal();
  const inn = pop(frame, fps, 0);
  const st = pop(frame, fps, stampAt);
  const o = fadeOut(sec, out, 0.5);
  return (
    <AbsoluteFill>
      <div style={{ ...card, position: "absolute", left: 170, width: 740, top: MID - 150, padding: "38px 44px", scale: `${inn * (0.6 + 0.4 * o)}`, opacity: o, rotate: `${(1 - inn) * -6}deg` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 72, height: 72, borderRadius: 18, background: reel.blue, display: "grid", placeItems: "center", color: ON_PRIMARY, fontWeight: 800, fontSize: 34 }}>{icon}</div>
          <div>
            <div style={{ fontSize: 44, fontWeight: 800, color: "#0B1220", letterSpacing: "-0.02em" }}>{title}</div>
            <div style={{ fontSize: 30, color: "#5A6275", fontWeight: 600 }}>{subtitle}</div>
          </div>
        </div>
        <div style={{ height: 18, borderRadius: 9, background: "#E9EDF5", marginTop: 26, width: "86%" }} />
        <div style={{ height: 18, borderRadius: 9, background: "#E9EDF5", marginTop: 12, width: "64%" }} />
        <div style={{ position: "absolute", right: 30, top: 70, border: `8px solid ${stampColor}`, color: stampColor, borderRadius: 16, padding: "6px 18px", fontWeight: 900, fontSize: 52, letterSpacing: "0.02em", rotate: "-12deg", opacity: st > 0.02 ? 1 : 0, scale: `${2.2 - 1.2 * st}` }}>
          {stamp}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 2. BigWord: blueprint panel that draws itself, then a two-line term + up to 4 chips. The reveal / "the key concept".
export const BigWord: React.FC<{ line1: string; line2: string; line2At?: number; chips?: string[]; chipsAt?: number; out?: number }> = ({ line1, line2, line2At = 0.76, chips = [], chipsAt = 1.2, out }) => {
  const { frame, fps, sec } = useLocal();
  const draw = interpolate(frame, [0, 0.9 * fps], [1, 0], clamp);
  const inn = pop(frame, fps, 0.1);
  const words = interpolate(sec, [line2At, line2At + 0.19], [0, 1], clamp);
  const fit = (s: string, max: number) => Math.min(max, Math.floor(1500 / Math.max(6, s.length)));
  return (
    <AbsoluteFill style={{ opacity: fadeOut(sec, out) }}>
      <div style={{ position: "absolute", left: 110, top: MID - 200, width: 860, height: 400, borderRadius: 26, background: rgba(B.panel, 0.82), backgroundImage: `linear-gradient(${rgba(B.accent, 0.18)} 2px, transparent 2px), linear-gradient(90deg, ${rgba(B.accent, 0.18)} 2px, transparent 2px)`, backgroundSize: "40px 40px", boxShadow: "0 30px 70px rgba(0,0,0,0.5)", opacity: inn, scale: `${0.9 + 0.1 * inn}` }}>
        <svg width={860} height={400} style={{ position: "absolute", inset: 0 }}>
          <rect x={18} y={18} width={824} height={364} rx={18} fill="none" stroke={CYAN} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={draw} />
          <path d="M 60 300 H 300 M 560 300 H 800" stroke={B.accentSoft} strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={draw} />
        </svg>
        <div style={{ position: "absolute", top: 70, width: "100%", textAlign: "center", fontFamily: reelFonts.keyword, fontWeight: 900, color: "#FFFFFF", fontSize: fit(line1, 86), letterSpacing: "-0.05em", lineHeight: 1, opacity: inn }}>{line1}</div>
        <div style={{ position: "absolute", top: 160, width: "100%", textAlign: "center", fontFamily: reelFonts.keyword, fontWeight: 900, color: CYAN, fontSize: fit(line2, 104), letterSpacing: "-0.05em", lineHeight: 1, opacity: words }}>{line2}</div>
        <div style={{ position: "absolute", bottom: 40, width: "100%", display: "flex", justifyContent: "center", gap: 16 }}>
          {chips.map((c, i) => {
            const p = pop(frame, fps, chipsAt + i * 0.18);
            return <div key={c} style={{ padding: "8px 22px", borderRadius: 999, border: `3px solid ${B.accentSoft}`, color: "#E8F7FF", fontFamily: fonts.mono, fontWeight: 700, fontSize: 28, opacity: p, scale: `${p}` }}>{c}</div>;
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 3. Sketch: a sheet of paper slides in and a hand-drawn diagram draws itself (up to 4 boxes: 3 on top, 1 below) + a note.
// Thinking on paper, planning, "design it first".
export const Sketch: React.FC<{ boxes: { label: string; at: number }[]; linksAt: number; note: string; noteAt: number; out?: number }> = ({ boxes, linksAt, note, noteAt, out }) => {
  const { frame, fps, sec } = useLocal();
  const inn = pop(frame, fps, 0.4);
  const d = (a: number, b: number) => interpolate(sec, [a, b], [1, 0], clamp);
  const slots = [[40, 60], [305, 60], [570, 60], [305, 290]];
  const hand = "Caveat, 'Segoe Print', cursive";
  return (
    <AbsoluteFill style={{ opacity: fadeOut(sec, out) }}>
      <div style={{ position: "absolute", left: 140, top: MID - 210, width: 800, height: 420, background: "#FAFAF8", borderRadius: 10, boxShadow: "0 30px 60px rgba(0,0,0,0.45)", rotate: `${-3 + (1 - inn) * -8}deg`, translate: `0 ${(1 - inn) * 500}px` }}>
        <svg width={800} height={420} viewBox="0 0 800 460">
          {boxes.slice(0, 4).map((b, i) => {
            const [x, y] = slots[i];
            return (
              <g key={i}>
                <rect x={x} y={y} width={190} height={96} rx={14} fill="none" stroke="#1A1A1A" strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={d(b.at, b.at + 0.45)} />
                <text x={x + 95} y={y + 62} textAnchor="middle" fontFamily={hand} fontSize={40} fontWeight={700} fill="#1A1A1A" opacity={1 - d(b.at + 0.3, b.at + 0.5)}>{b.label}</text>
              </g>
            );
          })}
          <path d={`M 232 108 H 300${boxes.length > 2 ? " M 497 108 H 565" : ""}${boxes.length > 3 ? " M 400 160 V 285" : ""}`} stroke={B.primary} strokeWidth={6} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={d(linksAt, linksAt + 0.6)} />
          <text x={560} y={380} fontFamily={hand} fontSize={44} fill={B.primary} fontWeight={700} opacity={1 - d(noteAt, noteAt + 0.3)}>{note}</text>
        </svg>
      </div>
    </AbsoluteFill>
  );
};

// 4. ChatPrompt: a dark AI chat; the prompt types, sends, then gets a verdict (red ✕ strike, or lime ✓). "Don't just ask AI to ...".
export const ChatPrompt: React.FC<{ text: string; typeFrom?: number; typeTo?: number; verdict: "no" | "yes"; verdictAt: number; out?: number }> = ({ text, typeFrom = 0.35, typeTo = 1.15, verdict, verdictAt, out }) => {
  const { frame, fps, sec } = useLocal();
  const inn = pop(frame, fps, 0);
  const typed = Math.floor(interpolate(sec, [typeFrom, typeTo], [0, text.length], clamp));
  const sent = sec > typeTo + 0.1;
  const x = pop(frame, fps, verdictAt);
  const col = verdict === "no" ? RED : LIME;
  return (
    <AbsoluteFill style={{ opacity: fadeOut(sec, out, 0.25) }}>
      <div style={{ position: "absolute", left: 120, top: MID - 170, width: 840, height: 340, borderRadius: 30, background: "#1E1F24", boxShadow: "0 30px 70px rgba(0,0,0,0.55), 0 0 0 2px rgba(255,255,255,0.08)", opacity: inn, scale: `${0.92 + 0.08 * inn}`, fontFamily: fonts.sans }}>
        <div style={{ position: "absolute", left: 30, top: 22, color: "#A6A6A3", fontSize: 28, fontWeight: 600 }}>New chat</div>
        {sent && (
          <div style={{ position: "absolute", right: 34, top: 80, maxWidth: 700, background: "#3A3B42", color: "#fff", padding: "18px 28px", borderRadius: 26, fontSize: 44, fontWeight: 600 }}>
            {text}
            {verdict === "no" && x > 0.01 && <div style={{ position: "absolute", left: -10, right: -10, top: "50%", height: 8, background: RED, borderRadius: 4, scale: `${x} 1`, transformOrigin: "0 50%" }} />}
          </div>
        )}
        <div style={{ position: "absolute", left: 30, right: 30, bottom: 28, height: 86, borderRadius: 43, background: "#2A2B31", display: "flex", alignItems: "center", padding: "0 30px", color: sent ? "#6B6C73" : "#fff", fontSize: 38, overflow: "hidden", whiteSpace: "nowrap" }}>
          {sent ? "Ask anything" : text.slice(0, typed)}
          {!sent && <span style={{ width: 3, height: 42, background: "#fff", marginLeft: 4, opacity: Math.floor(sec * 3) % 2 }} />}
        </div>
        {x > 0.01 && (
          <div style={{ position: "absolute", right: -30, top: -40, width: 130, height: 130, borderRadius: 65, background: col, color: verdict === "no" ? "#fff" : "#0A0A0A", display: "grid", placeItems: "center", fontSize: 90, fontWeight: 900, scale: `${x}`, boxShadow: "0 12px 30px rgba(0,0,0,0.4)" }}>{verdict === "no" ? "✕" : "✓"}</div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// 5. Bubbles: up to 4 pill bubbles pop in one by one, zig-zag (questions AI asks you, options, objections).
export const Bubbles: React.FC<{ badge?: string; items: { text: string; at: number }[]; out?: number }> = ({ badge = "AI", items, out }) => {
  const { frame, fps, sec } = useLocal();
  const xs = [120, 220, 140, 200];
  const step = items.length > 3 ? 120 : 150;
  const top = MID - 190 + (items.length > 3 ? -30 : 0);
  return (
    <AbsoluteFill style={{ opacity: fadeOut(sec, out, 0.25) }}>
      {items.slice(0, 4).map((q, i) => {
        const p = pop(frame, fps, q.at);
        return (
          <div key={i} style={{ position: "absolute", left: xs[i], top: top + i * step, display: "flex", alignItems: "center", gap: 16, background: "rgba(10,14,30,0.88)", border: `3px solid ${CYAN}`, borderRadius: 999, padding: "14px 30px 14px 14px", opacity: p, scale: `${p}`, transformOrigin: "0 50%", boxShadow: "0 18px 40px rgba(0,0,0,0.45)" }}>
            <div style={{ width: 62, height: 62, borderRadius: 31, background: CYAN, color: "#06141F", display: "grid", placeItems: "center", fontFamily: fonts.sans, fontWeight: 800, fontSize: 28 }}>{badge}</div>
            <div style={{ color: "#fff", fontFamily: fonts.sans, fontWeight: 600, fontSize: 38, whiteSpace: "nowrap" }}>{q.text}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// 6. Typed: a terminal-style card where a precise instruction types out, then a lime result pill. "Give exact directions".
export const Typed: React.FC<{ label: string; text: string; typeTo?: number; ok: string; okAt: number; out?: number }> = ({ label, text, typeTo = 2.3, ok, okAt, out }) => {
  const { frame, fps, sec } = useLocal();
  const typed = Math.floor(interpolate(sec, [0.2, typeTo], [0, text.length], clamp));
  const inn = pop(frame, fps, 0);
  const okp = pop(frame, fps, okAt);
  return (
    <AbsoluteFill style={{ opacity: fadeOut(sec, out, 0.25) }}>
      <div style={{ position: "absolute", left: 100, width: 880, top: MID - 120, padding: "30px 34px", borderRadius: 30, background: "rgba(8,12,28,0.92)", border: `3px solid ${rgba(B.accent, 0.7)}`, boxShadow: "0 30px 70px rgba(0,0,0,0.55)", opacity: inn, scale: `${0.92 + 0.08 * inn}` }}>
        <div style={{ color: CYAN, fontFamily: fonts.mono, fontWeight: 700, fontSize: 26, marginBottom: 12 }}>{label}</div>
        <div style={{ color: "#F5F5F4", fontFamily: fonts.mono, fontWeight: 500, fontSize: 38, lineHeight: 1.3, minHeight: 150 }}>
          {text.slice(0, typed)}
          <span style={{ display: "inline-block", width: 18, height: 40, background: CYAN, marginLeft: 4, verticalAlign: "middle", opacity: Math.floor(sec * 3) % 2 }} />
        </div>
        <div style={{ position: "absolute", right: 30, bottom: -36, background: LIME, color: "#0A0A0A", fontFamily: fonts.sans, fontWeight: 800, fontSize: 34, padding: "12px 28px", borderRadius: 999, opacity: okp, scale: `${okp}` }}>{ok}</div>
      </div>
    </AbsoluteFill>
  );
};

// 7. ChipsCounters: up to 6 tilted white chips (tools, courses, apps) + red counters that run up (cost of the wrong path).
// Counters are ILLUSTRATIVE: never present them as a statistic. Format "inr" = Indian grouping (5,00,000).
export const ChipsCounters: React.FC<{ chips: string[]; counters: { prefix: string; to: number; suffix?: string; format?: "inr" | "plain" }[]; countFrom: number; countTo: number; out?: number }> = ({ chips, counters, countFrom, countTo, out }) => {
  const { frame, fps, sec } = useLocal();
  return (
    <AbsoluteFill style={{ opacity: fadeOut(sec, out, 0.25) }}>
      {chips.slice(0, 6).map((tname, i) => {
        const p = pop(frame, fps, 0.15 + i * 0.22);
        return (
          <div key={tname} style={{ position: "absolute", left: 120 + (i % 3) * 280, top: MID - 200 + Math.floor(i / 3) * 110, width: 250, padding: "16px 0", textAlign: "center", borderRadius: 20, background: "#FFFFFF", fontFamily: fonts.sans, fontWeight: 700, fontSize: 32, color: "#1A1A1A", boxShadow: "0 14px 30px rgba(0,0,0,0.4)", opacity: p, rotate: `${(i % 2 ? 1 : -1) * (6 - 4 * p)}deg`, scale: `${p}` }}>{tname}</div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: MID + 60, display: "flex", justifyContent: "center", gap: 30, opacity: sec > countFrom ? 1 : 0 }}>
        {counters.map((c, i) => {
          const v = Math.round(interpolate(sec, [countFrom, countTo], [0, c.to], clamp));
          const n = c.format === "inr" ? v.toLocaleString("en-IN") : String(v);
          return <div key={i} style={{ background: RED, color: "#fff", fontFamily: fonts.sans, fontWeight: 900, fontSize: 52, padding: "14px 30px", borderRadius: 22, fontVariantNumeric: "tabular-nums" }}>{`${c.prefix}${n}${c.suffix ?? ""}`}</div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

// 8. BrandRail: the brand's logo, then a glowing rail with numbered steps. For the call to action.
export const BrandRail: React.FC<{ logoAt?: number; steps: string[]; stepAt: number[]; out?: number }> = ({ logoAt = 0.3, steps, stepAt, out }) => {
  const { frame, fps, sec } = useLocal();
  const logo = pop(frame, fps, logoAt);
  const rail = interpolate(sec, [stepAt[0] - 0.22, stepAt[stepAt.length - 1] + 0.4], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: fadeOut(sec, out, 0.29) }}>
      <Img src={brandFile(KIT.logo.watermark.file)} style={{ position: "absolute", left: 540 - 260, top: MID - 150, width: 520, maxHeight: 230, objectFit: "contain", opacity: logo, scale: `${0.85 + 0.15 * logo}` }} />
      <div style={{ position: "absolute", left: 90, right: 90, top: MID + 90, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.18)" }}>
        <div style={{ height: 8, borderRadius: 4, background: CYAN, width: `${rail * 100}%`, boxShadow: `0 0 20px ${CYAN}` }} />
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: MID + 52, display: "flex", justifyContent: "space-between" }}>
        {steps.map((s, i) => {
          const p = pop(frame, fps, stepAt[i]);
          return (
            <div key={s} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: p, scale: `${0.7 + 0.3 * p}` }}>
              <div style={{ width: 76, height: 76, borderRadius: 38, background: B.primary, border: `5px solid ${CYAN}`, color: ON_PRIMARY, display: "grid", placeItems: "center", fontFamily: fonts.sans, fontWeight: 800, fontSize: 34 }}>{i + 1}</div>
              <div style={{ color: "#fff", fontFamily: fonts.sans, fontWeight: 700, fontSize: 32, textShadow: "0 3px 12px rgba(0,0,0,0.7)", whiteSpace: "nowrap" }}>{s}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// 9. Rocket: a rocket launches past the character with a cyan trail. Final line / "take off" payoff.
export const Rocket: React.FC<{ launchAt?: number; flyFor?: number }> = ({ launchAt = 1.1, flyFor = 2.3 }) => {
  const { frame, fps, sec } = useLocal();
  const go = interpolate(sec, [launchAt, launchAt + flyFor], [0, 1], { ...clamp, easing: (x) => x * x });
  const inn = pop(frame, fps, 0);
  const x = 760 + go * 260;
  const y = 980 - go * 1200;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="trail" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor={CYAN} stopOpacity={0} />
            <stop offset="1" stopColor={B.accentSoft} stopOpacity={0.9} />
          </linearGradient>
        </defs>
        <path d={`M 760 1060 Q ${760 + go * 120} ${1000 - go * 500} ${x} ${y + 70}`} stroke="url(#trail)" strokeWidth={26} fill="none" strokeLinecap="round" opacity={go > 0 ? 1 : 0} />
        <g transform={`translate(${x} ${y}) rotate(${12 + go * 10}) scale(${inn})`}>
          <path d="M 0 -80 C 40 -40 40 30 28 60 L -28 60 C -40 30 -40 -40 0 -80 Z" fill="#F5F5F4" stroke={KIT.character.colors.outline} strokeWidth={7} />
          <circle cx={0} cy={-18} r={17} fill={CYAN} stroke={KIT.character.colors.outline} strokeWidth={6} />
          <path d="M -28 30 L -52 70 L -26 62 Z M 28 30 L 52 70 L 26 62 Z" fill={B.primary} stroke={KIT.character.colors.outline} strokeWidth={6} />
          <path d={`M -16 64 Q 0 ${110 + Math.sin(frame) * 14} 16 64 Z`} fill="#FFB020" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// 10. Headline: a news card (outlet + date + headline + source line) for "News in 45s" / "the character reacts".
// Use real, checkable headlines only, paraphrased; the source line is mandatory.
export const Headline: React.FC<{ outlet: string; date: string; headline: string; source: string; highlight?: string; highlightAt?: number; out?: number }> = ({ outlet, date, headline, source, highlight, highlightAt = 1.2, out }) => {
  const { frame, fps, sec } = useLocal();
  const inn = pop(frame, fps, 0);
  const hl = interpolate(sec, [highlightAt, highlightAt + 0.4], [0, 1], clamp);
  const parts = highlight && headline.includes(highlight) ? headline.split(highlight) : [headline];
  return (
    <AbsoluteFill style={{ opacity: fadeOut(sec, out) }}>
      <div style={{ ...card, position: "absolute", left: 110, width: 860, top: MID - 200, padding: "34px 40px 30px", opacity: inn, scale: `${0.9 + 0.1 * inn}`, rotate: `${(1 - inn) * 4}deg` }}>
        <div style={{ display: "flex", justifyContent: "space-between", color: "#5A6275", fontSize: 28, fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase" }}>
          <span style={{ color: reel.blue }}>{outlet}</span>
          <span>{date}</span>
        </div>
        <div style={{ fontSize: 52, fontWeight: 800, color: "#0B1220", lineHeight: 1.12, letterSpacing: "-0.02em", marginTop: 18 }}>
          {parts[0]}
          {parts.length > 1 && (
            <span style={{ backgroundImage: `linear-gradient(${LIME}, ${LIME})`, backgroundSize: `${hl * 100}% 100%`, backgroundRepeat: "no-repeat", padding: "0 4px" }}>{highlight}</span>
          )}
          {parts.length > 1 && parts[1]}
        </div>
        <div style={{ marginTop: 22, color: "#8A91A3", fontSize: 24, fontWeight: 600 }}>Source: {source}</div>
      </div>
    </AbsoluteFill>
  );
};

// 11. MythReality: a red MYTH card flips to a lime REALITY card. "Hiring myth vs reality".
export const MythReality: React.FC<{ myth: string; reality: string; flipAt: number; out?: number }> = ({ myth, reality, flipAt, out }) => {
  const { frame, fps, sec } = useLocal();
  const inn = pop(frame, fps, 0);
  const flip = spring({ frame: frame - flipAt * fps, fps, config: { damping: 14, mass: 0.7 } });
  const showBack = flip > 0.5;
  const face = (tag: string, text: string, bg: string, ink: string) => (
    <div style={{ position: "absolute", inset: 0, borderRadius: 34, background: bg, padding: "34px 44px", boxShadow: "0 30px 60px rgba(0,0,0,0.45)", fontFamily: fonts.sans }}>
      <div style={{ display: "inline-block", padding: "6px 20px", borderRadius: 999, background: ink, color: bg, fontWeight: 900, fontSize: 30, letterSpacing: "0.06em" }}>{tag}</div>
      <div style={{ marginTop: 22, color: ink, fontWeight: 800, fontSize: 50, lineHeight: 1.15, letterSpacing: "-0.02em" }}>{text}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ opacity: fadeOut(sec, out) }}>
      <div style={{ position: "absolute", left: 140, width: 800, top: MID - 170, height: 340, opacity: inn, scale: `${0.9 + 0.1 * inn}`, transform: `perspective(1600px) rotateY(${flip * 180}deg)` }}>
        {!showBack && face("MYTH", myth, RED, "#FFFFFF")}
        {showBack && <div style={{ position: "absolute", inset: 0, transform: "rotateY(180deg)" }}>{face("REALITY", reality, LIME, "#0A0A0A")}</div>}
      </div>
    </AbsoluteFill>
  );
};

// 12. Checklist: a dark card whose items tick in one by one. Steps, "what to do this week", skills a job post asks for.
export const Checklist: React.FC<{ title: string; items: { text: string; at: number }[]; out?: number }> = ({ title, items, out }) => {
  const { frame, fps, sec } = useLocal();
  const inn = pop(frame, fps, 0);
  return (
    <AbsoluteFill style={{ opacity: fadeOut(sec, out) }}>
      <div style={{ position: "absolute", left: 130, width: 820, top: MID - 60 - items.length * 48, padding: "30px 40px", borderRadius: 30, background: "rgba(8,12,28,0.92)", border: `3px solid ${rgba(B.accent, 0.7)}`, boxShadow: "0 30px 70px rgba(0,0,0,0.55)", opacity: inn, scale: `${0.92 + 0.08 * inn}`, fontFamily: fonts.sans }}>
        <div style={{ color: CYAN, fontFamily: fonts.mono, fontWeight: 700, fontSize: 28, marginBottom: 18 }}>{title}</div>
        {items.slice(0, 5).map((it, i) => {
          const p = pop(frame, fps, it.at);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 14, opacity: 0.35 + 0.65 * Math.min(1, p) }}>
              <div style={{ width: 54, height: 54, borderRadius: 14, border: `4px solid ${CYAN}`, background: p > 0.5 ? LIME : "transparent", display: "grid", placeItems: "center", color: "#0A0A0A", fontWeight: 900, fontSize: 36, scale: `${0.8 + 0.2 * Math.min(1.2, p)}` }}>{p > 0.5 ? "✓" : ""}</div>
              <div style={{ color: "#fff", fontWeight: 700, fontSize: 40 }}>{it.text}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// Registry: template name (episode JSON "template") -> component.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const MG_TEMPLATES: Record<string, React.FC<any>> = {
  StampCard, BigWord, Sketch, ChatPrompt, Bubbles, Typed, ChipsCounters, BrandRail, Rocket, Headline, MythReality, Checklist,
};
