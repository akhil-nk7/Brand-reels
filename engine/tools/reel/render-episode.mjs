// Render every clip of a reel into <edit>/<EP>/clips as versioned ProRes, check frame counts,
// copy the episode's SFX from the kit palette, and write clips/manifest.json for the Resolve assembly.
//   node tools/reel/render-episode.mjs EP02                  render whatever has no version yet (resumable)
//   node tools/reel/render-episode.mjs EP02 --only MG07,CAP  re-render these as the next -vN (never overwrites)
//   node tools/reel/render-episode.mjs EP02 --manifest       only rewrite the manifest from the latest versions
// Item names: S<scene id>, MG<mg id>, CAP, WM (watermark), END (end card).
import fs from "node:fs";
import path from "node:path";
import { CONFIG, FPS, HANDLE, arg, epPaths, flag, frameCount, latestVersion, nextVersion, readEp, remotion, writeJson } from "./lib.mjs";
import { reportVisuals } from "./visuals.mjs";

const EP = process.argv[2];
if (!EP) {
  console.error("usage: node tools/reel/render-episode.mjs EP02 [--only S03,MG07,CAP] [--manifest]");
  process.exit(1);
}
const p = epPaths(EP);
const ep = readEp(EP);
if (!ep.voEnd || !ep.scenes.length) throw new Error(`${p.json}: run analyze-vo and fill scenes first`);
if (!flag("manifest") && !reportVisuals(ep.id)) { console.error("Not rendered: give this video its own look first."); process.exit(1); }
fs.mkdirSync(p.clips, { recursive: true });
fs.mkdirSync(p.sfx, { recursive: true });

const frames = Math.round(ep.voEnd * FPS);
const items = [
  ...ep.scenes.map((s) => ({ base: `S${s.id}`, comp: `${ep.id}-S${s.id}`, expect: Math.round((s.end - s.start) * FPS) + 2 * HANDLE })),
  ...ep.mg.map((m) => ({ base: `MG${m.id}`, comp: `${ep.id}-MG${m.id}`, expect: Math.round((m.end - m.start) * FPS) })),
  { base: "CAP", comp: `${ep.id}-Captions`, expect: frames },
  { base: "WM", comp: `${ep.id}-Watermark`, expect: frames },
  { base: "END", comp: `${ep.id}-EndCard`, expect: ep.endCard.frames },
];
const only = arg("only")?.split(",").map((s) => s.trim().toUpperCase());
const pick = (it) => (only ? only.some((o) => it.base.toUpperCase() === o || it.base.toUpperCase().startsWith(o)) : latestVersion(p.clips, it.base) === 0);

if (!flag("manifest")) {
  const todo = items.filter(pick);
  console.log(`${ep.id}: rendering ${todo.length}/${items.length} clips -> ${p.clips}`);
  for (const [n, it] of todo.entries()) {
    const v = nextVersion(p.clips, it.base);
    const out = path.join(p.clips, `${it.base}-v${v}.mov`);
    console.log(`[${n + 1}/${todo.length}] ${it.comp} -> ${path.basename(out)}`);
    remotion(["render", it.comp, out, "--log=error"]);
    const got = frameCount(out);
    if (got !== it.expect) throw new Error(`${path.basename(out)}: ${got} frames, expected ${it.expect}`);
  }
}

// SFX: copy each episode sound from the kit palette if the edit folder doesn't have it yet
for (const s of ep.sfx) {
  const dst = path.join(p.sfx, s.file);
  const src = path.join(CONFIG.kit, "sfx", s.file);
  if (!fs.existsSync(dst)) {
    if (!fs.existsSync(src)) throw new Error(`SFX ${s.file} is in neither ${p.sfx} nor the kit palette`);
    fs.copyFileSync(src, dst);
  }
}
const files = ep.sfx.map((s) => s.file);
const dup = files.filter((f, i) => files.indexOf(f) !== i);
if (dup.length) console.warn(`WARNING: SFX used more than once: ${[...new Set(dup)].join(", ")} (house rule: every hit a different sound)`);

// manifest for resolve-assemble.py (every path absolute; frames are timeline frames from 0)
const clip = (base) => {
  const v = latestVersion(p.clips, base);
  if (!v) throw new Error(`no render of ${base} yet`);
  return path.join(p.clips, `${base}-v${v}.mov`);
};
const video = [];
ep.scenes.forEach((s, i) => {
  const rec = Math.round(s.start * FPS);
  const next = i < ep.scenes.length - 1 ? Math.round(ep.scenes[i + 1].start * FPS) : frames;
  video.push({ track: 1, bin: "Scenes", file: clip(`S${s.id}`), record: rec, srcIn: HANDLE, len: next - rec });
});
video.push({ track: 2, bin: "Brand", file: clip("WM"), record: 0, srcIn: 0, len: frames });
for (const m of ep.mg) video.push({ track: 4, bin: "Remotion MG", file: clip(`MG${m.id}`), record: Math.round(m.start * FPS), srcIn: 0, len: Math.round((m.end - m.start) * FPS) });
video.push({ track: 4, bin: "Remotion MG", file: clip("END"), record: frames, srcIn: 0, len: ep.endCard.frames });
const leak = path.join(CONFIG.kit, "vfx", "lightleak-12.mov");
if (ep.lightLeaks.length && !fs.existsSync(leak)) console.warn(`No light leak clip at ${leak}: that effect is left out.`);
else for (const l of ep.lightLeaks) video.push({ track: 5, bin: "VFX", file: leak, record: l.frame, srcIn: 0, len: l.frames, composite: "screen", zoom: 3.2 });
video.push({ track: 6, bin: "Captions", file: clip("CAP"), record: 0, srcIn: 0, len: frames });

const audio = [{ track: 1, bin: "VO", file: path.join(p.vo, ep.vo), record: 0, db: 0 }];
for (const s of ep.sfx) audio.push({ track: s.track, bin: "SFX", file: path.join(p.sfx, s.file), record: s.frame, db: s.db });
if (ep.music?.file) audio.push({ track: 4, bin: "Music", file: ep.music.file, record: 0, db: ep.music.db ?? -13.6, len: frames + ep.endCard.frames });

const manifest = {
  ep: ep.id,
  title: ep.title,
  fps: FPS,
  frames,
  total: frames + ep.endCard.frames,
  project: ep.project ?? `${ep.id} v1`,
  timeline: `${ep.project ?? `${ep.id} v1`} - Edit`,
  videoTracks: ["Video 1", "Video 2", "Video 3", "Remotion MG", "Light Leaks (over MG)", "Captions"],
  audioTracks: ["VO", "SFX", "SFX (overlap)", "Music"],
  bins: ["Scenes", "Remotion MG", "Captions", "SFX", "Music", "Brand", "VO", "VFX"],
  video,
  audio,
  markers: ep.markers,
};
const mf = path.join(p.clips, "manifest.json");
writeJson(mf, manifest);
console.log(`manifest -> ${mf}  (${video.length} video items, ${audio.length} audio items, ${ep.markers.length} markers)`);
