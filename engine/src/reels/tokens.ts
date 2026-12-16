import { Easing } from "remotion";
import { loadFont as loadInterTight } from "@remotion/google-fonts/InterTight";
import { loadFont as loadAnek } from "@remotion/google-fonts/AnekMalayalam";
import { loadFont as loadMerri } from "@remotion/google-fonts/Merriweather";
import { loadFont as loadBarlowC } from "@remotion/google-fonts/BarlowCondensed";
import { colors as site } from "../brand";
import { B, brandFonts } from "../reel/brandkit";

// Caption and card style.

const interTight = loadInterTight("normal", { weights: ["500", "700", "800", "900"], subsets: ["latin"] });
const anek = loadAnek("normal", { weights: ["500", "600", "700"], subsets: ["latin", "malayalam"] });
const merri = loadMerri("normal", { weights: ["700", "900"], subsets: ["latin"] });
const barlowC = loadBarlowC("normal", { weights: ["600", "700"], subsets: ["latin"] });

export const reelFonts = {
  keyword: `${brandFonts.keyword}${interTight.fontFamily}`, // the big caption word
  caption: `${brandFonts.text}${anek.fontFamily}, ${interTight.fontFamily}`, // small Malayalam/English lines: condensed
  serif: merri.fontFamily, // concept titles on white ("Illusion of Fluency")
  hud: barlowC.fontFamily,
} as const;

export const reel = {
  // caption accents (sampled)
  lime: B.captionAnswer, // default keyword colour (Reel 01/02)
  red: B.captionProblem, // negative keyword ("Tutorial Hell")
  yellow: B.captionExtra, // keyword colour in the dark/red-lit Reel 4 look
  white: "#FFFFFF",
  // cutaway grounds
  paper: "#FAFAF8", // off-white concept cards
  ink: "#1A1A1A", // text on paper
  inkSoft: "#3A3A3A",
  pastelA: "#D6ECFF", // pastel gradient (prompt-bar cutaway): baby blue
  pastelB: "#EBDDFF", // lilac
  pastelC: "#F6DCF5", // pink
  navy: "#0B1A2E", // dark product/GitHub cutaways
  navy2: "#16365C",
  // product-demo highlight ring
  amber: "#FCCC6C",
  // HUD (Reel 4)
  hud: "#4FD3FF",
  hudDeep: "#0A6F9E",
  // brand (site) for UI chrome, pills and end cards
  blue: site.blue,
  cyan: site.cyan,
} as const;

export const reelEase = {
  out: Easing.bezier(0.22, 1, 0.36, 1), // same curve as the site
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
} as const;

// Seconds. Measured at 30 fps from the reels.
export const reelTiming = {
  wordFade: 0.13, // Malayalam/English caption words fade in over ~4 frames, one by one with the speech
  keywordIn: 0, // the big keyword hard-cuts on (appears in one frame)
  pushPerSec: 0.035, // cutaways: constant slow push-in, ~3.5% scale per second, never stops
  cursorMove: 0.6,
  clickPress: 0.12,
  typeCps: 18, // typing speed, characters per second
  whip: 0.2, // whip/radial-blur transition into a HUD
} as const;

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
