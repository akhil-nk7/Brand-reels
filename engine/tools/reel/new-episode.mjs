// Scaffold a new reel.
//   node tools/reel/new-episode.mjs EP02 "Prompting is not a skill"
// Creates the edit folder (vo, sfx, clips, stills), public/reel/<ep>/worlds, a skeleton episode JSON,
// and registers it in src/reel/episodes/index.ts. Refuses to touch an episode that already exists.
import fs from "node:fs";
import path from "node:path";
import { epPaths, writeJson, PROJECT } from "./lib.mjs";

const end = JSON.parse(fs.readFileSync(path.join(PROJECT, "src", "reel", "brand-active.json"), "utf8")).endCard;

const [EP, title = "Untitled"] = process.argv.slice(2);
if (!/^EP\d{2,3}$/i.test(EP ?? "")) {
  console.error('usage: node tools/reel/new-episode.mjs EP02 "Title"');
  process.exit(1);
}
const p = epPaths(EP);
if (fs.existsSync(p.json)) {
  console.error(`${p.json} already exists. Not overwriting.`);
  process.exit(1);
}
for (const d of [p.vo, p.sfx, p.clips, p.stills, p.worlds]) fs.mkdirSync(d, { recursive: true });

writeJson(p.json, {
  id: p.id,
  title,
  look: { idea: "", place: "", cast: [], thread: "", objects: [], colours: [], light: "", style: "" },
  voEnd: 0,
  captionY: 230,
  vo: "",
  scenes: [],
  beats: [],
  mg: [],
  endCard: { lines: [{ text: end.line1, tone: "dim" }, { text: end.line2, tone: "cyan" }], eyebrow: end.smallText, phone: end.phone, frames: 90 },
  lightLeaks: [],
  sfx: [],
  markers: [],
});
writeJson(p.rms, []);

const idx = path.join(PROJECT, "src", "reel", "episodes", "index.ts");
let s = fs.readFileSync(idx, "utf8");
s = s.replace("// @reel-imports", `// @reel-imports\nimport ${p.low} from "./${p.low}.json";\nimport ${p.low}Rms from "./${p.low}.rms.json";`);
s = s.replace("  // @reel-entries", `  // @reel-entries\n  { ep: ${p.low} as unknown as ReelEpisode, rms: ${p.low}Rms },`);
fs.writeFileSync(idx, s);

console.log(`Scaffolded ${p.id} "${title}"
  edit folder : ${p.edit}
  worlds      : ${p.worlds}
  episode     : ${p.json}
Next: node tools/reel/analyze-vo.mjs ${p.id} "<voice-over.mp3>" "<script.txt>"`);
