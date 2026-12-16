import { Easing } from "remotion";
import { loadFont as loadArchivo } from "@remotion/google-fonts/Archivo";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { B, brandFonts, rgba } from "./reel/brandkit";

// Design tokens. Name, colours, logo, fonts and character come from the
// active brand kit (brand-kits/<name>, see tools/reel/brand.mjs); the rest of the system is set here.

// ---------- Type (site: --sans Archivo 100–900, --mono JetBrains Mono) ----------
const archivo = loadArchivo("normal", { weights: ["400", "600", "700", "800"], subsets: ["latin"] });
const mono = loadMono("normal", { weights: ["400", "500", "700"], subsets: ["latin"] });

export const fonts = {
  sans: `${brandFonts.text}${archivo.fontFamily}`,
  mono: mono.fontFamily,
  headlineWeight: 700, // site h1: Archivo 700
  buttonWeight: 600, // site .btn: 600
  bodyWeight: 400,
  headlineTracking: "-0.04em", // h1: -3.04px @ 76px
  headlineLeading: 0.98, // h1: 74.48 / 76
  buttonTracking: "-0.005em",
} as const;

// ---------- Colour ----------
export const colors = {
  // core
  blue: B.primary, // --blue: primary, buttons, CTA fill
  blueHi: B.primaryLight, // --blue-hi: hover / lighter blue
  cyan: B.accent, // --cyan: accent; on dark it is the ink for payoff words and the wordmark "AI"
  cyanSoft: B.accentSoft, // brand-look blade highlight
  onCyan: B.onAccent,
  // dark "brand" look (use for video)
  ink: B.dark, // --bg (dark)
  ink2: "#0C0C0C",
  surface: B.surface, // cards / chips on dark
  surface2: "#111111",
  fg: B.text, // text on dark
  fg2: "#A6A6A3",
  fg3: "#858582",
  fgDim: B.textDim, // the dim first line of a two-tone headline
  hairline: "rgba(255,255,255,0.10)",
  // light look (paper)
  paper: "#F6F5F1",
  paperInk: "#111214",
  paperDim: "#8A8D93",
  error: "#C2261A",
} as const;

// Signature "blade" swash: blue → cyan, clipped to this polygon (site --blade).
export const blade = {
  fill: `linear-gradient(90deg, ${colors.blue}, ${colors.cyan})`,
  clip: "polygon(0% 100%, 10% 64%, 20% 40%, 40% 24%, 60% 12%, 90% 0%, 100% 34%, 90% 44%, 60% 64%, 30% 80%, 10% 96%)",
} as const;

export const radius = { card: 16, chip: 14, ctl: 12, tag: 6, pill: 999 } as const;

export const shadows = {
  chipDark: "inset 0 0 0 1px rgba(255,255,255,0.10), 0 24px 48px -20px rgba(0,0,0,0.9)",
  btnPrimary:
    `inset 0 1px 0 rgba(255,255,255,0.18), inset 0 -1px 0 rgba(0,0,0,0.18), 0 1px 2px ${rgba(B.primary, 0.35)}, 0 8px 18px -10px ${rgba(B.primary, 0.7)}`,
} as const;

// ---------- Delivery format ----------
export const format = {
  width: 1080,
  height: 1920,
  fps: 30,
  safe: { top: 220, bottom: 420, side: 90 }, // Reels/Shorts UI
} as const;

// ---------- Motion (site keyframes and timing tokens) ----------
export const ease = {
  site: Easing.bezier(0.22, 1, 0.36, 1), // --ease: every site entrance
  stamp: Easing.bezier(0.3, 1.5, 0.5, 1), // overshoot used on pop-in chips / payoff stamp
  in: Easing.bezier(0.7, 0, 0.84, 0), // exits (video-only addition)
  inOut: Easing.bezier(0.65, 0, 0.35, 1), // bob / drift
} as const;

// seconds
export const timing = {
  press: 0.12, // --t-press
  state: 0.18, // --t-state
  expand: 0.28, // --t-expand
  slide: 0.42, // --t-slide
  reveal: 0.8, // --t-reveal: line entrance
  lineStagger: 0.09, // [data-enter]: i * 90ms + 60ms
  lineOffset: 0.06,
  enterRise: 14, // @keyframes enter: translateY(14px) at 1x; scaled for 1080w video
  strike: 0.75, // .strike__blade scaleX 0→1
  chipIn: 0.7, // chip-in: translateY(10px) scale(.96)
  chipBob: 7, // chip-bob: 0 → -8px, alternate
  draw: 0.6, // check-mark stroke draw
  popIn: 0.45, // pop-in: translateY(10px) scale(.85) with ease.stamp
  shine: 1.1, // button shine sweep
  exit: 0.3,
} as const;

// Site px → video px. The site hero h1 is 76px on desktop; a 1080×1920 headline is ~2× that.
export const VIDEO_SCALE = 2;
