// Installs Brand Reels. Double-click INSTALL.cmd, or: node install.mjs
//   --home <folder>  install under another folder instead of your user folder (for tests)
//   --no-open        don't open the My Brand folder at the end
// Run it again with a newer version to update: your brand, your videos and your own changes are kept.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const at = (n) => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : null; };
const home = path.resolve(at("--home") ?? os.homedir());
const root = path.join(home, "Brand Reels"), engine = path.join(root, "engine"), brand = path.join(root, "My Brand"), videos = path.join(root, "Videos");
const skill = path.join(home, ".claude", "skills", "brand-reels");
const stop = (m) => { console.error(`\n${m}`); process.exit(1); };

const [maj, min] = process.versions.node.split(".").map(Number);
if (maj < 20 || (maj === 20 && min < 19) || maj === 21 || (maj === 22 && min < 13) || maj === 23) stop(`Your Node.js (${process.versions.node}) doesn't fit. Install the LTS version from nodejs.org, then run this again.`);
for (const t of ["ffmpeg", "ffprobe"]) if (spawnSync(t, ["-version"]).status !== 0) stop("FFmpeg is missing. Install it (winget install Gyan.FFmpeg), then run this again.");

const walk = (d, rel = "") => fs.readdirSync(path.join(d, rel), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(d, path.join(rel, e.name)) : [path.join(rel, e.name)]));
const update = fs.existsSync(path.join(engine, "package.json"));
console.log(`${update ? "Updating" : "Installing"} Brand Reels in ${root}\n`);

// 1. engine. On an update the person's brand, videos and lists stay; any other file that differs is kept in a backup first.
const MINE = /^(tools.reel.config\.json|src.reel.(brand-active\.json|character-active\.tsx|(episodes|story).index\.ts)|public.brand-active.*)$/;
const backup = path.join(root, `engine-backup-${new Date().toISOString().slice(0, 19).replace(/\D/g, "")}`);
let saved = 0;
for (const f of walk(path.join(here, "engine"))) {
  const from = path.join(here, "engine", f), to = path.join(engine, f);
  if (fs.existsSync(to)) {
    if (MINE.test(f) || fs.readFileSync(to).equals(fs.readFileSync(from))) continue;
    fs.mkdirSync(path.dirname(path.join(backup, f)), { recursive: true });
    fs.copyFileSync(to, path.join(backup, f));
    saved++;
  }
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
}
fs.mkdirSync(path.join(videos, "_kit", "sfx"), { recursive: true });
const cfg = path.join(engine, "tools", "reel", "config.json");
const slash = (p) => p.replace(/\\/g, "/");
if (!update) fs.writeFileSync(cfg, JSON.stringify({ editRoot: slash(videos), kit: slash(path.join(videos, "_kit")), brandFolder: slash(brand), silenceDb: -38, silenceMin: 0.18 }, null, 2) + "\n");
console.log(`  engine     ok${saved ? `  (${saved} changed files kept in ${backup})` : ""}`);

// 2. the person's own folder: made once, never overwritten
if (!fs.existsSync(path.join(brand, "BRAND FORM.txt"))) fs.cpSync(path.join(engine, "brand-kits", "_form"), brand, { recursive: true, force: false });
for (const f of ["GUIDE.md", "CLAUDE.md"]) fs.copyFileSync(path.join(here, f), path.join(root, f));
console.log("  My Brand   ok");

// 3. the skill, so Claude knows how to use all this
if (here !== skill) {
  fs.mkdirSync(path.join(skill, "references"), { recursive: true });
  fs.copyFileSync(path.join(here, "SKILL.md"), path.join(skill, "SKILL.md"));
  for (const f of fs.readdirSync(path.join(here, "references"))) fs.copyFileSync(path.join(here, "references", f), path.join(skill, "references", f));
}
fs.writeFileSync(path.join(skill, "paths.json"), JSON.stringify({ root: slash(root), engine: slash(engine), myBrand: slash(brand), videos: slash(videos) }, null, 2) + "\n");
console.log("  Claude     ok  (skill: brand-reels)");

// 4. the drawing library, from npm
console.log("  Getting the drawing library. This can take a few minutes ...\n");
const npm = spawnSync("npm ci --no-audit --no-fund --loglevel=error", { cwd: engine, stdio: "inherit", shell: true });
if (npm.status !== 0) stop("The drawing library could not be installed. Check your internet connection and run this again.");

console.log(`
Done.

Next:
  1. Put your logo in "1 Logo" and fill in "BRAND FORM.txt" in this folder:
     ${brand}
  2. Open Claude Code and type:  set up my brand
`);
if (process.platform === "win32" && !process.argv.includes("--no-open")) spawnSync("explorer", [brand]);
