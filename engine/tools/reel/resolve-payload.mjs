// Print the run_script payload for the DaVinci Resolve MCP: manifest dict + MODE + resolve_assemble.py.
//   node tools/reel/resolve-payload.mjs EP02 build   > payload.py     (or: update)
// Claude passes the file's text as run_script's `script` (timeout 300).
import fs from "node:fs";
import path from "node:path";
import { TOOLS, epPaths } from "./lib.mjs";

const [EP, MODE = "build"] = process.argv.slice(2);
const m = fs.readFileSync(path.join(epPaths(EP).clips, "manifest.json"), "utf8");
const py = fs.readFileSync(path.join(TOOLS, "resolve_assemble.py"), "utf8");
process.stdout.write(`true, false, null = True, False, None\nM = ${JSON.stringify(JSON.parse(m))}\nMODE = ${JSON.stringify(MODE)}\n${py}`);
