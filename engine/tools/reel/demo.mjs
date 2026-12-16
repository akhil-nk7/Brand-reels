// A silent demo in the active brand: logo, colours, captions, character, last screen. For approving the brand.
//   node tools/reel/demo.mjs      -> <videos>/EP00/EP00 final vN.mp4 and <videos>/EP00/stills/review-vN.jpg
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { FPS, PROJECT, TOOLS, epPaths, ff, readEp, writeJson } from "./lib.mjs";

const run = (f, ...a) => {
  const r = spawnSync(process.execPath, [path.join(TOOLS, f), ...a], { cwd: PROJECT, stdio: "inherit" });
  if (r.status !== 0) process.exit(1);
};
const p = epPaths("EP00");
const kit = JSON.parse(fs.readFileSync(path.join(PROJECT, "src", "reel", "brand-active.json"), "utf8"));
if (!fs.existsSync(p.json)) {
  run("new-episode.mjs", "EP00", "Brand demo");
  run("new-story.mjs", "EP00", "--demo");
}
const ep = readEp("EP00");
ep.beats = [
  { span: [0.2, 2.5], lead: ["This is", 0.3, 0.6], keyword: [kit.name.split(/\s+/)[0].toUpperCase().slice(0, 12), 0.9], tone: "white" },
  { span: [2.6, 3.9], lead: ["When", 2.6, 2.6], keyword: ["TROUBLE", 2.7], tail: ["comes", 3, 3.1], tone: "red" },
  { span: [4.1, 7.9], lead: ["there is an", 4.1, 4.4], keyword: ["IDEA", 4.7], tail: ["ready", 5, 5.1], tone: "white" },
  { span: [8.1, 11.9], lead: ["Every video gets its own", 8.1, 8.6], keyword: ["WORLD", 8.8], tone: "lime" },
];
ep.mg = [{ id: "01-Follow", start: 9.6, end: 12, template: "FollowCard", props: { pressAt: 1.2 } }];
ep.endCard = { ...ep.endCard, lines: [{ text: kit.endCard.line1, tone: "dim" }, { text: kit.endCard.line2, tone: "cyan" }], eyebrow: kit.endCard.smallText, phone: kit.endCard.phone };
writeJson(p.json, ep);
// pretend voice, so the mouth moves
const speaking = (s) => ep.beats.some((b) => s > b.span[0] && s < b.span[0] + 1.6);
writeJson(p.rms, Array.from({ length: 12 * FPS }, (_, i) => (speaking(i / FPS) ? +(-24 + 12 * Math.sin(i * 1.1)).toFixed(1) : -90)));
fs.mkdirSync(p.pub, { recursive: true });
ff(["-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", "12", path.join(p.pub, "vo.mp3")]);
run("review.mjs", "EP00", "--frames", "45,95,150,185,260,320,435");
run("export-mp4.mjs", "EP00");
