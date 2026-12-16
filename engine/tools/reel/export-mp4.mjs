// The finished video as one MP4, without an editing program: picture + voice + sound effects + optional music, at about -14 LUFS.
//   node tools/reel/export-mp4.mjs EP01        -> <videos>/EP01/EP01 final v1.mp4 (next time v2, never overwrites)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { CONFIG, FPS, PROJECT, duration, epPaths, ff, readEp } from "./lib.mjs";
import { reportVisuals } from "./visuals.mjs";

const EP = process.argv[2];
if (!EP) { console.error("usage: node tools/reel/export-mp4.mjs EP01"); process.exit(1); }
const p = epPaths(EP), ep = readEp(EP);
if (!ep.voEnd || !ep.scenes.length) { console.error(`${p.id} has no scenes yet.`); process.exit(1); }
if (!reportVisuals(p.id)) { console.error("Not exported: give this video its own look first."); process.exit(1); }
const hits = ep.sfx.map((s) => {
  const file = [path.join(p.sfx, s.file), path.join(CONFIG.kit, "sfx", s.file)].find((f) => fs.existsSync(f));
  if (!file) throw new Error(`Sound ${s.file} was not found in ${p.sfx} or the sound palette`);
  return { file, at: s.frame / FPS, db: s.db };
});
fs.mkdirSync(p.edit, { recursive: true });
let v = 1;
while (fs.existsSync(path.join(p.edit, `${p.id} final v${v}.mp4`))) v++;
const out = path.join(p.edit, `${p.id} final v${v}.mp4`);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "reel-")), pic = path.join(tmp, "picture.mp4");
console.log(`${p.id}: drawing the video ...`);
const serveUrl = await bundle({ entryPoint: path.join(PROJECT, "src", "index.ts"), rspack: true });
const composition = await selectComposition({ serveUrl, id: `${ep.id}-Preview` });
let shown = -1;
const onProgress = ({ progress }) => { const n = Math.floor(progress * 10) * 10; if (n > shown) console.log(`  ${(shown = n)}%`); };
await renderMedia({ serveUrl, composition, codec: "h264", crf: 17, pixelFormat: "yuv420p", imageFormat: "jpeg", jpegQuality: 92, outputLocation: pic, onProgress });
fs.rmSync(serveUrl, { recursive: true, force: true });

const total = duration(pic), inputs = ["-i", pic], chain = [], mix = ["[0:a]"];
const stereo = "aformat=sample_rates=48000:channel_layouts=stereo";
hits.forEach((h, i) => {
  inputs.push("-i", h.file);
  chain.push(`[${i + 1}:a]${stereo},volume=${h.db}dB,adelay=${Math.round(h.at * 1000)}:all=1[s${i}]`);
  mix.push(`[s${i}]`);
});
if (ep.music?.file) {
  inputs.push("-stream_loop", "-1", "-i", ep.music.file);
  chain.push(`[${hits.length + 1}:a]${stereo},volume=${ep.music.db ?? -20}dB,afade=t=out:st=${(total - 1.5).toFixed(2)}:d=1.5[m]`);
  mix.push("[m]");
}
chain.push(`${mix.join("")}amix=inputs=${mix.length}:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]`);
const r = ff(["-v", "error", "-y", ...inputs, "-filter_complex", chain.join(";"), "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-t", String(total), "-movflags", "+faststart", out]);
fs.rmSync(tmp, { recursive: true, force: true });
if (r.status !== 0) { console.error(r.stderr); process.exit(1); }
console.log(`finished video -> ${out}  (${total.toFixed(1)} s, ${hits.length} sounds${ep.music?.file ? ", music" : ""})`);
