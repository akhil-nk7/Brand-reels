// The brand used in every video: name, colours, logo, fonts, character and voice.
//   node tools/reel/brand.mjs form "<folder>"     makes a "My Brand" folder to fill in
//   node tools/reel/brand.mjs import ["<folder>"] reads that folder, makes the brand kit, checks it and switches to it
//   node tools/reel/brand.mjs list                brand kits, and the one in use
//   node tools/reel/brand.mjs check <kit>         what is missing or hard to read
//   node tools/reel/brand.mjs use <kit>           switches every new render to this kit
//   node tools/reel/brand.mjs sheet               one picture with every expression and pose of the character
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { CONFIG, PROJECT, TOOLS, remotion } from "./lib.mjs";

const [cmd = "list", name] = process.argv.slice(2);
const KITS = path.join(PROJECT, "brand-kits");
const FORM = path.join(KITS, "_form");
const SRC = path.join(PROJECT, "src", path.basename(TOOLS));
const ACTIVE = path.join(SRC, "brand-active.json");
const PUB = path.join(PROJECT, "public", "brand-active");
const EXPR = ["neutral", "happy", "laughing", "shocked", "skeptical", "thinking", "dizzy", "sad", "angry", "mindblown"];
const PICS = /\.(png|svg|webp|jpe?g)$/i, FONTS = /\.(ttf|otf|woff2?)$/i;

const read = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const kits = () => fs.readdirSync(KITS, { withFileTypes: true }).filter((e) => e.isDirectory() && e.name !== "_form").map((e) => e.name);
const die = (m) => { console.error(m); process.exit(1); };
const filesIn = (dir, re) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => re.test(f)).sort() : []);

// ---------- colour maths ----------
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c) => `#${c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("").toUpperCase()}`;
const mix = (a, b, k) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * k));
const lum = (h) => rgb(h).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const readable = (c, bg, min) => { let k = 0; while (contrast(mix(c, "#FFFFFF", k), bg) < min && k < 1) k += 0.05; return mix(c, "#FFFFFF", Math.min(1, k)); };
const colour = (v) => {
  let m = /#?\b([0-9a-f]{6})\b/i.exec(v);
  if (m) return `#${m[1].toUpperCase()}`;
  m = /^#?([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(v.trim());
  if (m) return `#${[1, 2, 3].map((i) => m[i] + m[i]).join("").toUpperCase()}`;
  m = /(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/.exec(v);
  return m && [1, 2, 3].every((i) => +m[i] < 256) ? hex([+m[1], +m[2], +m[3]]) : null;
};

// ---------- pictures ----------
const sizeOf = (f) => {
  if (/\.svg$/i.test(f)) {
    const s = fs.readFileSync(f, "utf8"), vb = /viewBox=["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(s);
    if (vb) return [+vb[1], +vb[2]];
    const w = /<svg[^>]*\swidth=["']([\d.]+)/.exec(s), h = /<svg[^>]*\sheight=["']([\d.]+)/.exec(s);
    return w && h ? [+w[1], +h[1]] : null;
  }
  try { return execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0:s=x", f], { encoding: "utf8" }).trim().split("x").map(Number); } catch { return null; }
};
// share of see-through pixels and average brightness of the visible ones (0..1); null for SVG
const inkOf = (f) => {
  if (/\.svg$/i.test(f)) return null;
  let raw;
  try { raw = execFileSync("ffmpeg", ["-v", "error", "-i", f, "-vf", "scale=160:-2,format=rgba", "-frames:v", "1", "-f", "rawvideo", "-"], { maxBuffer: 1 << 26 }); } catch { return null; }
  let clear = 0, seen = 0, sum = 0;
  for (let i = 0; i < raw.length; i += 4) {
    if (raw[i + 3] < 40) clear++;
    if (raw[i + 3] > 128) { seen++; sum += (0.3 * raw[i] + 0.59 * raw[i + 1] + 0.11 * raw[i + 2]) / 255; }
  }
  return { clear: clear / (raw.length / 4), light: seen ? sum / seen : 0 };
};
const images = (dir) => {
  const out = {};
  for (const e of EXPR) for (const s of ["", "-talk"]) { const f = filesIn(path.join(dir, "character"), PICS).find((n) => n.toLowerCase().replace(PICS, "") === e + s); if (f) out[e + s] = `character/${f}`; }
  return out;
};

// ---------- check a kit ----------
const check = (n) => {
  const dir = path.join(KITS, n), file = path.join(dir, "brand.json");
  if (!fs.existsSync(file)) die(`No brand kit "${n}". Kits: ${kits().join(", ")}`);
  let k;
  try { k = read(file); } catch (e) { die(`brand-kits/${n}/brand.json is not valid JSON: ${e.message}`); }
  const bad = [], warn = [];
  const walk = (tpl, val, p) => {
    for (const key of Object.keys(tpl)) {
      const at = p ? `${p}.${key}` : key, a = tpl[key], v = val?.[key];
      if (v === undefined) bad.push(`${at} is missing`);
      else if (a && typeof a === "object" && !Array.isArray(a)) walk(a, v, at);
      else if (Array.isArray(a) !== Array.isArray(v) || typeof a !== typeof v) bad.push(`${at} should be ${Array.isArray(a) ? "a list" : `a ${typeof a}`}`);
      else if (typeof a === "string" && /^#/.test(a) && !/^#[0-9a-f]{6}$/i.test(v)) bad.push(`${at}: "${v}" is not a colour like #1A2B3C`);
    }
  };
  walk(read(path.join(KITS, "starter", "brand.json")), k, "");
  if (bad.length) return { k, dir, bad, warn };
  const need = (f, what) => {
    const full = path.resolve(dir, f);
    if (!f || !full.startsWith(dir + path.sep) || !fs.existsSync(full)) bad.push(`${what}: "${f}" is not in brand-kits/${n}`);
  };
  need(k.logo.watermark.file, "logo.watermark");
  need(k.logo.endCard.file, "logo.endCard");
  for (const f of ["keyword", "text"]) if (k.fonts[f]) need(k.fonts[f], `fonts.${f}`);
  if (!bad.length) for (const f of [k.logo.watermark.file, k.logo.endCard.file]) {
    if (f !== k.logo.watermark.file && fs.readFileSync(path.join(dir, f)).equals(fs.readFileSync(path.join(dir, k.logo.watermark.file)))) continue; // same picture twice
    const i = inkOf(path.join(dir, f));
    if (i && i.clear < 0.02) warn.push(`The ${f === k.logo.watermark.file ? "" : "big "}logo has no see-through background: it will show as a box`);
    else if (i && i.light < 0.28) warn.push(`The ${f === k.logo.watermark.file ? "" : "big "}logo is dark and the videos are dark: use a light version`);
  }
  const ch = k.character, own = path.join(dir, "character", "character.tsx");
  if (!["rig", "images", "none"].includes(ch.type)) bad.push('character.type must be "rig", "images" or "none"');
  if (ch.type === "images" && !images(dir).neutral) bad.push("The character needs at least a picture called neutral.png");
  if (ch.type === "rig") {
    if (!fs.existsSync(own)) bad.push(`brand-kits/${n}/character/character.tsx is missing`);
    else if (n !== "starter" && fs.readFileSync(own, "utf8").includes("PLACEHOLDER CHARACTER")) warn.push(`The character is still the grey placeholder. Ask Claude: "draw my character"`);
  }
  for (const [a, b, min, why] of [["text", "dark", 4.5, "Last screen text"], ["accent", "dark", 3, "The second colour"], ["captionAnswer", "dark", 4.5, "Captions for answers"], ["captionProblem", "dark", 3, "Captions for problems"]]) {
    const c = contrast(k.colors[a], k.colors[b]);
    if (c < min) warn.push(`${why} may be hard to read: ${k.colors[a]} on ${k.colors[b]}`);
  }
  return { k, dir, bad, warn };
};
const report = ({ bad, warn }, n) => {
  bad.forEach((b) => console.log(`  FIX   ${b}`));
  warn.forEach((w) => console.log(`  LOOK  ${w}`));
  console.log(bad.length ? `${n}: ${bad.length} to fix` : `${n}: ready${warn.length ? `, ${warn.length} to look at` : ""}`);
};
const use = (n) => {
  const r = check(n);
  report(r, n);
  if (r.bad.length) process.exit(1);
  const { k, dir } = r;
  fs.rmSync(PUB, { recursive: true, force: true }); // only ever holds copies of a kit's files
  const files = [k.logo.watermark.file, k.logo.endCard.file, k.fonts.keyword, k.fonts.text].filter(Boolean);
  if (k.character.type === "images") { k.character.images = images(dir); files.push(...Object.values(k.character.images)); }
  for (const f of files) { const to = path.join(PUB, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(dir, f), to); }
  fs.writeFileSync(ACTIVE, JSON.stringify({ kit: n, ...k }, null, 1) + "\n");
  fs.writeFileSync(path.join(SRC, "character-active.tsx"), k.character.type === "rig"
    ? `export { Character } from "../../brand-kits/${n}/character/character";\n`
    : `import type { ReelProps } from "./character-types";\n// this brand has no drawn character\nexport const Character: React.FC<ReelProps> = () => null;\n`);
  console.log(`Now using "${k.name}". New episodes get its last screen. Clips rendered earlier keep their old look until you render them again.`);
};

// ---------- the form ----------
const LABELS = fs.existsSync(path.join(FORM, "BRAND FORM.txt")) ? [...fs.readFileSync(path.join(FORM, "BRAND FORM.txt"), "utf8").matchAll(/^([A-Z][^#:\n]*):/gm)].map((m) => m[1]) : [];
const readForm = (file) => {
  const out = Object.fromEntries(LABELS.map((l) => [l, ""]));
  const buf = fs.readFileSync(file);
  const text = (buf[0] === 0xff && buf[1] === 0xfe ? buf.toString("utf16le") : buf.toString("utf8")).replace(/^﻿/, "");
  let cur = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const l = LABELS.find((x) => line.toLowerCase().replace(/\s+:/, ":").startsWith(`${x.toLowerCase()}:`));
    if (l) { cur = l; out[l] = line.slice(line.indexOf(":") + 1).trim(); }
    else if (cur && !line.startsWith("#")) out[cur] += `${out[cur] ? "\n" : ""}${line}`; // answer goes on in the next line
    else if (line.startsWith("#") && /^#[0-9a-f]{6}$/i.test(line) && cur && !out[cur]) out[cur] = line; // colour typed under its label
  }
  return out;
};
const list = (v) => v.split(/\n|;/).map((s) => s.replace(/^[-*•]\s*/, "").trim()).filter(Boolean);

const importBrand = (from) => {
  const file = path.join(from, "BRAND FORM.txt");
  if (!fs.existsSync(file)) die(`No "BRAND FORM.txt" in ${from}`);
  const f = readForm(file), fix = [], look = [];
  const col = (label, must) => {
    if (!f[label]) { if (must) fix.push(`Fill in "${label}" in BRAND FORM.txt`); return null; }
    const c = colour(f[label]);
    if (!c) fix.push(`"${label}": "${f[label]}" is not a colour code. Write it like #1A2B3C`);
    return c;
  };
  if (!f["Brand name"]) fix.push('Fill in "Brand name" in BRAND FORM.txt');
  const main = col("Main colour", true), second = col("Second colour"), bg = col("Background colour"), win = col("Caption colour for answers"), prob = col("Caption colour for problems");

  const logoDir = path.join(from, "1 Logo"), logos = filesIn(logoDir, PICS);
  const small = logos.find((l) => /small|corner|watermark/i.test(l)) ?? logos.find((l) => !/big|large|end/i.test(l)) ?? logos[0];
  const big = logos.find((l) => /big|large|end/i.test(l)) ?? small;
  if (!logos.length) fix.push('Put your logo (PNG, SVG or WEBP) in the folder "1 Logo"');

  const asked = f["Character type"].toLowerCase();
  const type = /draw/.test(asked) ? "rig" : /pict|image|photo/.test(asked) ? "images" : /none|^no\b/.test(asked) ? "none" : null;
  if (!type) fix.push(`"Character type": write drawn, pictures or none${asked ? ` (it says "${f["Character type"]}")` : ""}`);
  const charDir = path.join(from, "3 Character"), pics = filesIn(charDir, PICS);
  const isNeutral = (p) => p.toLowerCase().replace(PICS, "") === "neutral";
  if (type === "images" && !pics.some(isNeutral) && pics.length !== 1) fix.push(pics.length ? 'In "3 Character", name the main picture neutral.png' : 'Put your character\'s picture in "3 Character" and call it neutral.png');
  if (type === "rig" && !f["Character description"] && !pics.length) look.push("Describe your character in BRAND FORM.txt, or put a sketch in \"3 Character\"");
  const fonts = { Headline: filesIn(path.join(from, "2 Fonts", "Headline"), FONTS)[0], Text: filesIn(path.join(from, "2 Fonts", "Text"), FONTS)[0] };
  for (const l of ["Tagline part 1", "Caption language", "Voice name", "How we sound", "Call to action", "True facts"]) if (!f[l]) look.push(`"${l}" is empty`);
  if (fix.length) { fix.forEach((x) => console.log(`  FIX   ${x}`)); look.forEach((x) => console.log(`  LOOK  ${x}`)); console.log(`Your brand is not ready yet: ${fix.length} to fix in ${from}`); process.exit(1); }

  // everything the form leaves open is worked out from the main colour
  const dark = bg ?? mix(main, "#0A0A0B", 0.93);
  if (lum(dark) > 0.06) look.push(`The background ${dark} is light. The videos are made for a dark background`);
  const accent0 = second ?? mix(main, "#FFFFFF", 0.35), accent = readable(accent0, dark, 4.5);
  if (accent !== accent0 && second) look.push(`Your second colour ${second} is hard to see on the dark background, so ${accent} is used`);
  const answer = win ?? readable(accent, dark, 7);
  const colors = {
    primary: main, primaryLight: mix(main, "#FFFFFF", 0.18), accent, accentSoft: mix(accent, "#FFFFFF", 0.55), onAccent: lum(accent) > 0.25 ? mix(accent, "#000000", 0.9) : "#FFFFFF", panel: mix(main, "#000000", 0.4),
    dark, surface: mix(dark, "#FFFFFF", 0.06), text: "#F6F6F4", textDim: mix(dark, "#FFFFFF", 0.45),
    captionAnswer: answer, captionProblem: prob ?? "#FF3B3B", captionExtra: mix(answer, "#FFFFFF", 0.4),
  };
  const base = f["Brand name"].toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "my-brand";
  const other = (k) => fs.existsSync(path.join(KITS, k, "brand.json")) && read(path.join(KITS, k, "brand.json")).name !== f["Brand name"];
  let kit = base;
  for (let n = 2; other(kit); n++) kit = `${base}-${n}`; // two brands never share a kit
  if (["starter", "form"].includes(base)) die(`"${f["Brand name"]}" can't be used as a brand name here. Add a word to it.`);
  const dir = path.join(KITS, kit);
  fs.mkdirSync(path.join(dir, "character"), { recursive: true });
  for (const old of filesIn(dir, /^(logo-(small|big)|font-(headline|text))\./)) fs.rmSync(path.join(dir, old));
  for (const old of filesIn(path.join(dir, "character"), PICS)) fs.rmSync(path.join(dir, "character", old)); // copies; the originals stay in My Brand
  const take = (src, to) => { const n = to + path.extname(src).toLowerCase(); fs.copyFileSync(src, path.join(dir, n)); return n; };
  const fit = (file, maxW, maxH) => { const s = sizeOf(file); return s && s[1] ? Math.round(Math.min(maxW, (maxH * s[0]) / s[1])) : Math.round(maxW * 0.6); };
  const smallFile = path.join(logoDir, small), bigFile = path.join(logoDir, big);
  if (type === "images") for (const p of pics) if (isNeutral(p) || pics.length === 1 || EXPR.some((e) => p.toLowerCase().replace(PICS, "").replace(/-talk$/, "") === e)) fs.copyFileSync(path.join(charDir, p), path.join(dir, "character", pics.length === 1 ? `neutral${path.extname(p).toLowerCase()}` : p.toLowerCase()));
  const rig = path.join(dir, "character", "character.tsx");
  if (type === "rig" && !fs.existsSync(rig)) fs.copyFileSync(path.join(KITS, "starter", "character", "character.tsx"), rig); // a drawn character is never replaced
  fs.writeFileSync(path.join(dir, "brand.json"), JSON.stringify({
    name: f["Brand name"], colors,
    logo: { watermark: { file: take(smallFile, "logo-small"), width: fit(smallFile, 270, 110), right: 100, top: 180 }, endCard: { file: take(bigFile, "logo-big"), width: fit(bigFile, 820, 380) } },
    endCard: { line1: f["Tagline part 1"], line2: f["Tagline part 2"], smallText: f["City or website"], phone: f["Phone number"] },
    fonts: { keyword: fonts.Headline ? take(path.join(from, "2 Fonts", "Headline", fonts.Headline), "font-headline") : "", text: fonts.Text ? take(path.join(from, "2 Fonts", "Text", fonts.Text), "font-text") : "" },
    character: { type, name: f["Character name"], colors: { outline: mix(main, "#0B0B14", 0.82), glow: accent } },
    script: { language: f["Caption language"], voiceLanguage: f["Voice-over language"] || f["Caption language"], elevenLabsVoice: f["Voice name"], tone: f["How we sound"], callToAction: f["Call to action"], facts: list(f["True facts"]), neverSay: list(f["Never say"].replace(/,/g, ";")), characterDescription: f["Character description"] },
  }, null, 2) + "\n");
  const snd = filesIn(path.join(from, "4 Sounds"), /\.(wav|mp3)$/i), sfx = path.join(CONFIG.kit, "sfx");
  if (snd.length) { fs.mkdirSync(sfx, { recursive: true }); for (const s of snd) if (!fs.existsSync(path.join(sfx, s))) fs.copyFileSync(path.join(from, "4 Sounds", s), path.join(sfx, s)); }
  look.forEach((x) => console.log(`  LOOK  ${x}`));
  console.log(`Read ${from}\n  colours: ${main} + ${accent} on ${dark}   logo: ${small}${big !== small ? ` + ${big}` : ""}   fonts: ${fonts.Headline ?? "built-in"} / ${fonts.Text ?? "built-in"}   character: ${asked}   sounds: ${snd.length}`);
  use(kit);
};

if (cmd === "list") {
  const now = fs.existsSync(ACTIVE) ? read(ACTIVE).kit : "none";
  kits().forEach((k) => console.log(`${k === now ? "* " : "  "}${k}`));
} else if (cmd === "form") {
  if (!name) die('usage: node tools/reel/brand.mjs form "<new folder>"');
  if (fs.existsSync(path.join(name, "BRAND FORM.txt"))) die(`${name} already has a brand form. Not overwriting.`);
  fs.cpSync(FORM, name, { recursive: true, force: false });
  console.log(`Made ${path.resolve(name)}\nFill in "BRAND FORM.txt", add the logo, then: node tools/reel/brand.mjs import "${name}"`);
} else if (cmd === "import") {
  const from = name && !name.startsWith("--") ? name : CONFIG.brandFolder;
  if (!from) die('usage: node tools/reel/brand.mjs import "<My Brand folder>"');
  importBrand(path.resolve(from));
} else if (cmd === "check") {
  if (!name) die("usage: node tools/reel/brand.mjs check <kit>");
  const r = check(name);
  report(r, name);
  process.exit(r.bad.length ? 1 : 0);
} else if (cmd === "use") {
  if (!name) die("usage: node tools/reel/brand.mjs use <kit>");
  use(name);
} else if (cmd === "sheet") {
  const out = path.join(KITS, read(ACTIVE).kit, "character-sheet.png");
  remotion(["still", path.join("src", path.basename(TOOLS), "character-sheet.tsx"), "Character-Sheet", out, "--log=error", "--image-format=png"]);
  console.log(`character sheet -> ${out}`);
} else die("commands: form, import, list, check, use, sheet");
