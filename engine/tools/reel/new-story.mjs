// Start an animated background story for a reel.
//   node tools/reel/new-story.mjs EP09            -> src/reel/story/ep09.tsx (an empty stage to draw on), registered in story/index.ts
//   node tools/reel/new-story.mjs EP09 --demo     the brand demo instead (empty episodes only). Not a base for a real video
import fs from "node:fs";
import path from "node:path";
import { PROJECT, TOOLS, epPaths, flag, writeJson } from "./lib.mjs";

const EP = process.argv[2];
if (!/^EP\d{2,3}$/i.test(EP ?? "")) { console.error("usage: node tools/reel/new-story.mjs EP09 [--demo]"); process.exit(1); }
const p = epPaths(EP);
const dir = path.join(PROJECT, "src", "reel", "story");
const out = path.join(dir, `${p.low}.tsx`);
const name = p.low[0].toUpperCase() + p.low.slice(1);
if (!fs.existsSync(p.json)) { console.error(`No episode ${p.id}. Run new-episode.mjs first.`); process.exit(1); }
if (fs.existsSync(out)) { console.error(`${out} already exists. Not overwriting.`); process.exit(1); }
const idx = path.join(dir, "index.ts");
let s = fs.readFileSync(idx, "utf8");
if (!s.includes("// @story-imports") || !s.includes("  // @story-entries")) { console.error(`${idx} has lost its @story markers. Add them back first.`); process.exit(1); }
const demo = flag("demo") ? JSON.parse(fs.readFileSync(p.json, "utf8")) : null;
if (demo?.scenes.length) { console.error(`${p.id} already has scenes. Run again without --demo.`); process.exit(1); }

fs.writeFileSync(out, fs.readFileSync(path.join(TOOLS, demo ? "demo-story.tsx.txt" : "story-template.tsx.txt"), "utf8").replaceAll("__EP__", p.id).replaceAll("__NAME__", name));
s = s.replace("// @story-imports", `// @story-imports\nimport { ${name}Scene } from "./${p.low}";`).replace("  // @story-entries", `  // @story-entries\n  ${p.low}: ${name}Scene,`);
fs.writeFileSync(idx, s);
if (demo) {
  const cam = { s: [1, 1], x: [0, 0], y: [0, 0] };
  demo.scenes = [["01-hello", "hello", 0, 4], ["02-idea", "idea", 4, 8], ["03-close", "close", 8, 12]].map(([id, world, start, end]) => ({ id, world, story: p.low, start, end, cam, keys: [] }));
  demo.voEnd ||= 12;
  demo.scenes[2].end = demo.voEnd;
  writeJson(p.json, demo);
}
console.log(`story -> ${out}\nIn ${p.low}.json give every scene "story": "${p.low}" and a "world" name that the story file draws.${demo ? "" : `\nFill "look" there first: this video's own place, things, colours and light. Used so far: node tools/reel/visuals.mjs list`}`);
