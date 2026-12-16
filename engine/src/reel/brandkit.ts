import { continueRender, delayRender, staticFile } from "remotion";
import active from "./brand-active.json";

// The brand in use. Don't edit brand-active.json, character-active.tsx or public/brand-active: change brand-kits/<name>/ and run
//   node tools/reel/brand.mjs use <name>
type Logo = { file: string; width: number };
export type BrandKit = {
  name: string;
  colors: Record<"primary" | "primaryLight" | "accent" | "accentSoft" | "onAccent" | "panel" | "dark" | "surface" | "text" | "textDim" | "captionAnswer" | "captionProblem" | "captionExtra", string>;
  logo: { watermark: Logo & { right: number; top: number }; endCard: Logo };
  fonts: { keyword: string; text: string };
  character: {
    type: string; // "rig" (drawn in code, see character-active.tsx), "images" (own pictures) or "none"
    name: string;
    colors: Record<"outline" | "glow", string>; // card outlines; jet flames and speed trails
    images?: Record<string, string>; // filled in by brand.mjs: "happy" / "happy-talk" -> file
  };
};
export const KIT = active as unknown as BrandKit;
export const B = KIT.colors;
export const brandFile = (f: string) => staticFile(`brand-active/${f}`);

export const rgba = (hex: string, a: number) => `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(",")},${a})`;

// text on top of the main colour: white, or near-black when the main colour is light
const [pr, pg, pb] = [1, 3, 5].map((i) => parseInt(B.primary.slice(i, i + 2), 16));
export const ON_PRIMARY = 0.3 * pr + 0.59 * pg + 0.11 * pb > 160 ? "#0A0A0A" : "#FFFFFF";

// The stock backgrounds are drawn in blue. tint() turns their blues towards the brand's main colour and leaves every other
// colour alone. BASE_HUE is the hue they were drawn for: a brand with that hue gets them unchanged.
const BASE_HUE = 228;
const hsl = (h: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2;
  const hue = !d ? 0 : mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [hue * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l];
};
const [mainHue, mainSat] = hsl(B.primary);
const turn = Math.round(mainHue - BASE_HUE), keep = Math.min(1, mainSat * 2);
export const tint = (h: string) => {
  const [hue, s0, l] = hsl(h);
  if ((turn === 0 && keep === 1) || hue < 180 || hue > 290) return h;
  const s = s0 * keep, a = s * Math.min(l, 1 - l);
  const f = (n: number) => { const k = (n + (hue + turn + 720) / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0"); };
  return `#${f(0)}${f(8)}${f(4)}`;
};

// Optional font files from the kit. Put first in the font stack, so scripts they lack fall back to the house fonts.
const load = (file: string, family: string) => {
  if (!file) return "";
  if (typeof document !== "undefined") {
    const wait = delayRender(`font ${file}`);
    new FontFace(family, `url("${brandFile(file)}")`).load().then((f) => { document.fonts.add(f); continueRender(wait); }, (e) => { throw new Error(`Brand font ${file} could not be loaded: ${e}`); });
  }
  return `"${family}", `;
};
export const brandFonts = { keyword: load(KIT.fonts.keyword, "BrandKeyword"), text: load(KIT.fonts.text, "BrandText") };
