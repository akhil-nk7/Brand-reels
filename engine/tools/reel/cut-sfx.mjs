// Cut an episode's sound effects from any source files: silence trimmed off the front, peak at -3 dB, faded tail.
// Refuses the same sound twice (house rule). Writes <edit>/<EP>/sfx/*.wav and the "sfx" list of the episode JSON.
//   node tools/reel/cut-sfx.mjs EP09 hits.json
// hits.json: [{ "at": 3.12, "name": "02-power-down", "src": "C:/.../bass impact.wav", "max": 2.2, "db": -9, "moment": "lights go out" }, ...]
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { FPS, duration, epPaths, ff, readEp, writeJson } from "./lib.mjs";

const [EP, list] = process.argv.slice(2);
if (!EP || !list) { console.error("usage: node tools/reel/cut-sfx.mjs EP09 hits.json"); process.exit(1); }
const p = epPaths(EP);
const ep = readEp(EP);
const hits = JSON.parse(fs.readFileSync(list, "utf8")).sort((a, b) => a.at - b.at);
const seen = new Map();
for (const h of hits) {
  if (!fs.existsSync(h.src)) throw new Error(`missing ${h.src}`);
  const id = crypto.createHash("sha1").update(fs.readFileSync(h.src)).digest("hex"); // same sound under two names counts too
  if (seen.has(id)) throw new Error(`"${h.name}" and "${seen.get(id)}" are the same sound. Pick another one.`);
  seen.set(id, h.name);
}
fs.mkdirSync(p.sfx, { recursive: true });
const free = { 2: -1, 3: -1 };
ep.sfx = hits.map((h) => {
  const out = path.join(p.sfx, `${h.name}.wav`);
  const cut = `silenceremove=start_periods=1:start_threshold=-38dB,atrim=0:${h.max ?? 2}`;
  const peak = +(/max_volume: (-?[\d.]+) dB/.exec(ff(["-hide_banner", "-i", h.src, "-af", `${cut},volumedetect`, "-f", "null", "-"]).stderr)?.[1] ?? 0);
  const r = ff(["-v", "error", "-y", "-i", h.src, "-af", `${cut},asetpts=PTS-STARTPTS,volume=${(-3 - peak).toFixed(1)}dB,areverse,afade=t=in:d=0.25,areverse`, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", out]);
  if (r.status !== 0) throw new Error(r.stderr);
  const len = duration(out), frame = Math.round(h.at * FPS);
  const track = frame >= free[2] ? 2 : 3;
  if (frame < free[track]) throw new Error(`"${h.name}" overlaps hits on both A2 and A3. Shorten one.`);
  free[track] = frame + Math.ceil(len * FPS);
  console.log(`${h.at.toFixed(2).padStart(7)}s  A${track}  ${h.name.padEnd(22)} ${len.toFixed(2)}s  ${h.db} dB  <- ${path.basename(h.src)}`);
  return { frame, file: `${h.name}.wav`, track, db: h.db, moment: h.moment ?? "" };
});
writeJson(p.json, ep);
