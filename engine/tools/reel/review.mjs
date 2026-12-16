// Review sheet for a reel BEFORE rendering clips / building Resolve: one composite frame per caption beat
// (scene + watermark + MG + caption, as on the timeline), tiled into <edit>/<EP>/stills/review-vN.jpg.
//   node tools/reel/review.mjs EP02            contact sheet (each frame ~0.45 s after the beat's keyword lands)
//   node tools/reel/review.mjs EP02 --frames 410,1725   specific timeline frames instead
//   node tools/reel/review.mjs EP02 --mp4      also a watchable H.264 preview with the VO (stills/preview-vN.mp4)
// Look for: caption overlapping MG or the watermark, keyword too wide, the character covered, wrong expression for the line.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, renderMedia, selectComposition } from "@remotion/renderer";
import { FPS, PROJECT, arg, epPaths, ff, flag, nextVersion, readEp } from "./lib.mjs";
import { reportVisuals } from "./visuals.mjs";

const EP = process.argv[2];
const p = epPaths(EP);
const ep = readEp(EP);
fs.mkdirSync(p.stills, { recursive: true });
const id = `${ep.id}-Preview`;

const frames = arg("frames")
  ? arg("frames").split(",").map(Number)
  : ep.beats.map((b) => Math.min(Math.round(((b.keyword ? b.keyword[1] : b.span[0]) + 0.45) * FPS), Math.round(b.span[1] * FPS) - 2));

reportVisuals(ep.id);
console.log("bundling...");
const serveUrl = await bundle({ entryPoint: path.join(PROJECT, "src", "index.ts"), rspack: true });
const browser = await openBrowser("chrome");
const composition = await selectComposition({ serveUrl, id, puppeteerInstance: browser });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `reel-review-${ep.id}-`));
for (const [i, f] of frames.entries()) {
  await renderStill({ serveUrl, composition, frame: f, output: path.join(tmp, `f${String(i).padStart(3, "0")}.jpeg`), imageFormat: "jpeg", jpegQuality: 85, scale: 0.25, puppeteerInstance: browser });
  process.stdout.write(`\r${i + 1}/${frames.length} frames`);
}
console.log("");
const cols = Math.min(7, frames.length);
const rows = Math.ceil(frames.length / cols);
const v = nextVersion(p.stills, "review", ".jpg");
const sheet = path.join(p.stills, `review-v${v}.jpg`);
const r = ff(["-v", "error", "-y", "-framerate", "1", "-i", path.join(tmp, "f%03d.jpeg"), "-vf", `drawtext=text='%{n}':x=10:y=10:fontsize=26:fontcolor=yellow:box=1:boxcolor=black@0.6,tile=${cols}x${rows}:padding=6:color=0x222222`, "-frames:v", "1", "-q:v", "3", sheet]);
if (r.status !== 0) console.error(r.stderr);
fs.writeFileSync(sheet.replace(/\.jpg$/, ".txt"), frames.map((f, i) => `${i}\tframe ${f}\t${ep.beats[i] ? (ep.beats[i].keyword?.[0] ?? ep.beats[i].lead?.[0] ?? "") : ""}`).join("\n") + "\n");
console.log(`review sheet -> ${sheet}  (tile numbers = beat index; frame list in the .txt next to it)`);

if (flag("mp4")) {
  const mv = nextVersion(p.stills, "preview", ".mp4");
  const out = path.join(p.stills, `preview-v${mv}.mp4`);
  console.log("rendering preview mp4 (half size)...");
  await renderMedia({ serveUrl, composition, codec: "h264", outputLocation: out, scale: 0.5, puppeteerInstance: browser, onProgress: ({ progress }) => process.stdout.write(`\r${Math.round(progress * 100)}%`) });
  console.log(`\npreview -> ${out}`);
}
await browser.close({ silent: true });
fs.rmSync(tmp, { recursive: true, force: true });
