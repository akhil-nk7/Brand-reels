// Shared helpers for the reel tools. Node 20+, ffmpeg + ffprobe on PATH.
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const TOOLS = path.dirname(fileURLToPath(import.meta.url));
export const PROJECT = path.resolve(TOOLS, "..", "..");
export const CONFIG = JSON.parse(fs.readFileSync(path.join(TOOLS, "config.json"), "utf8"));
export const FPS = 30;
export const HANDLE = 12;

export const epPaths = (EP) => {
  const id = EP.toUpperCase();
  const low = id.toLowerCase();
  const edit = path.join(process.env.REEL_EDIT_ROOT || CONFIG.editRoot, id); // REEL_EDIT_ROOT: test runs
  return {
    id,
    low,
    edit,
    vo: path.join(edit, "vo"),
    sfx: path.join(edit, "sfx"),
    clips: path.join(edit, "clips"),
    stills: path.join(edit, "stills"),
    json: path.join(PROJECT, "src", "reel", "episodes", `${low}.json`),
    rms: path.join(PROJECT, "src", "reel", "episodes", `${low}.rms.json`),
    pub: path.join(PROJECT, "public", "reel", low),
    worlds: path.join(PROJECT, "public", "reel", low, "worlds"),
  };
};

export const readEp = (EP) => JSON.parse(fs.readFileSync(epPaths(EP).json, "utf8"));
export const writeJson = (f, o) => fs.writeFileSync(f, JSON.stringify(o, null, 1) + "\n");

export const ff = (args, cwd) => spawnSync("ffmpeg", args, { encoding: "utf8", maxBuffer: 1 << 28, cwd });
export const duration = (f) => +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { encoding: "utf8" }).trim();
export const frameCount = (f) =>
  +execFileSync("ffprobe", ["-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", f], { encoding: "utf8" }).trim();

// next free -vN for a clip base name in a folder (never overwrite)
export const nextVersion = (dir, base, ext = ".mov") => {
  let v = 1;
  while (fs.existsSync(path.join(dir, `${base}-v${v}${ext}`))) v++;
  return v;
};
export const latestVersion = (dir, base, ext = ".mov") => {
  let v = 0;
  while (fs.existsSync(path.join(dir, `${base}-v${v + 1}${ext}`))) v++;
  return v;
};

export const remotion = (args) => {
  // run the CLI through node directly: no shell, so paths with spaces stay one argument
  const r = spawnSync(process.execPath, [path.join(PROJECT, "node_modules", "@remotion", "cli", "remotion-cli.js"), ...args], { cwd: PROJECT, stdio: "inherit" });
  if (r.status !== 0) throw new Error(`remotion ${args.join(" ")} failed (${r.status})`);
};

export const arg = (name, def) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : def;
};
export const flag = (name) => process.argv.includes(`--${name}`);
