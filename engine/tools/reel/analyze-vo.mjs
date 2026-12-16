// Analyse the user's voice-over for a reel.
//   node tools/reel/analyze-vo.mjs EP02 "C:/.../voice.mp3" "C:/.../EP02/VO-SCRIPT.txt"
// 1. copies the VO to <edit>/<EP>/vo/ and public/reel/<ep>/vo.mp3
// 2. writes the per-frame loudness (lip sync) to src/reel/episodes/<ep>.rms.json
// 3. sets voEnd + vo in the episode JSON
// 4. finds speech / pauses (ffmpeg silencedetect) and, from the script (ONE caption line per text line),
//    writes a DRAFT timing to <edit>/<EP>/timing.json: each line's start/end snapped to real pauses, and an
//    estimated time for every word (syllable-weighted). Claude reads it to fill beats / scenes / mg times.
// Times are estimates; check them in the review sheet.
import fs from "node:fs";
import path from "node:path";
import { CONFIG, FPS, duration, epPaths, ff, readEp, writeJson } from "./lib.mjs";

const [EP, voIn, scriptIn] = process.argv.slice(2);
if (!EP || !voIn) {
  console.error('usage: node tools/reel/analyze-vo.mjs EP02 "<vo.mp3>" ["<script.txt>"]');
  process.exit(1);
}
const p = epPaths(EP);
const ep = readEp(EP);
fs.mkdirSync(p.vo, { recursive: true });
fs.mkdirSync(p.pub, { recursive: true });

// 1. copy VO (never overwrite an existing take: add -2, -3)
const vb = path.basename(voIn).replace(/[^\w.-]+/g, "_").slice(-60);
let voName = vb.startsWith(`${p.id}-VO-`) ? vb : `${p.id}-VO-${vb}`;
if (fs.existsSync(path.join(p.vo, voName)) && fs.readFileSync(path.join(p.vo, voName)).length !== fs.statSync(voIn).size) {
  let n = 2;
  const ext = path.extname(voName);
  while (fs.existsSync(path.join(p.vo, voName.replace(ext, `-${n}${ext}`)))) n++;
  voName = voName.replace(ext, `-${n}${ext}`);
}
fs.copyFileSync(voIn, path.join(p.vo, voName));
fs.copyFileSync(voIn, path.join(p.pub, "vo.mp3"));
const dur = +duration(voIn).toFixed(2);

// 2. per-frame RMS (dB) for lip sync
const rmsTxt = path.join(p.edit, "rms.tmp.txt");
ff(["-v", "error", "-i", voIn, "-af", `aresample=48000,asetnsamples=${48000 / FPS},astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level:file=rms.tmp.txt`, "-f", "null", "-"], p.edit);
const rms = fs
  .readFileSync(rmsTxt, "utf8")
  .split("\n")
  .filter((l) => l.includes("RMS_level"))
  .map((l) => {
    const v = l.split("=")[1].trim();
    return v === "-inf" ? -90 : Math.max(-90, +(+v).toFixed(1));
  });
fs.unlinkSync(rmsTxt);
writeJson(p.rms, rms);

// 3. episode JSON
ep.voEnd = dur;
ep.vo = voName;
writeJson(p.json, ep);

// 4. speech segments
const sd = ff(["-i", voIn, "-af", `silencedetect=noise=${CONFIG.silenceDb}dB:d=${CONFIG.silenceMin}`, "-f", "null", "-"]).stderr;
const pauses = [];
let cur = null;
for (const l of sd.split("\n")) {
  const a = l.match(/silence_start: ([\d.]+)/);
  const b = l.match(/silence_end: ([\d.]+)/);
  if (a) cur = { a: +a[1] };
  if (b && cur) {
    cur.b = +b[1];
    pauses.push(cur);
    cur = null;
  }
}
if (cur) pauses.push({ a: cur.a, b: dur });
const segs = [];
let t = 0;
for (const q of pauses) {
  if (q.a > t + 0.02) segs.push([+t.toFixed(2), +q.a.toFixed(2)]);
  t = q.b;
}
if (t < dur - 0.05) segs.push([+t.toFixed(2), dur]);
// a leading silence at 0 counts as a pause too
const inner = pauses.filter((q) => q.a > 0.05 && q.b < dur - 0.05);

const out = { ep: p.id, vo: voName, voEnd: dur, frames: Math.round(dur * FPS), speech: segs, pauses: inner.map((q) => [+q.a.toFixed(2), +q.b.toFixed(2)]), lines: [] };

if (scriptIn) {
  const lines = fs
    .readFileSync(scriptIn, "utf8")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));
  // syllable weight: vowel groups for Latin, letters for Malayalam script, 2 per digit
  const syl = (w) => {
    const m = w.match(/[\u0D05-\u0D39]/g)?.length ?? 0;
    const lat = w.toLowerCase().match(/[aeiouy]+/g)?.length ?? 0;
    const dig = w.match(/\d/g)?.length ?? 0;
    return Math.max(m + lat + dig * 2, /[\p{L}\d]/u.test(w) ? 1 : 0);
  };
  const words = lines.map((l) => l.split(/\s+/).filter(Boolean));
  const wts = words.map((ws) => ws.map(syl));
  const total = wts.flat().reduce((a, b) => a + b, 0) || 1;
  const speechTotal = segs.reduce((a, [x, y]) => a + (y - x), 0);
  // speech-time position -> real time
  const real = (st) => {
    let acc = 0;
    for (const [x, y] of segs) {
      if (st <= acc + (y - x)) return x + (st - acc);
      acc += y - x;
    }
    return dur;
  };
  // Boundaries: pick which pauses separate the lines (dynamic programming), so every line's speaking time is as
  // close as possible to its syllable share. Falls back to proportional placement when there are fewer pauses than breaks.
  const lw = wts.map((w) => w.reduce((x, y) => x + y, 0) || 1);
  const rate = speechTotal / total; // seconds of speech per syllable
  const n = lines.length;
  const P = inner;
  const startOf = (k) => (k < 0 ? segs[0]?.[0] ?? 0 : P[k].b); // line starting after pause k (-1 = VO start)
  const endOf = (k) => (k >= P.length ? segs.at(-1)?.[1] ?? dur : P[k].a); // line ending at pause k (P.length = VO end)
  const speechIn = (x, y) => segs.reduce((acc, [s1, s2]) => acc + Math.max(0, Math.min(y, s2) - Math.max(x, s1)), 0);
  const cost = (i, k0, k1) => {
    const d = speechIn(startOf(k0), endOf(k1));
    const want = lw[i] * rate;
    return ((d - want) * (d - want)) / want;
  };
  let bounds = [];
  if (n > 1 && P.length >= n - 1) {
    // best[i][k] = min cost for lines 0..i with line i ending at pause k
    const best = Array.from({ length: n }, () => new Array(P.length + 1).fill(Infinity));
    const from = Array.from({ length: n }, () => new Array(P.length + 1).fill(-1));
    for (let k = 0; k < P.length; k++) best[0][k] = cost(0, -1, k);
    for (let i = 1; i < n; i++) {
      const lastK = i === n - 1 ? [P.length] : [...Array(P.length).keys()];
      for (const k of lastK)
        for (let j = i - 1; j < k; j++) {
          if (best[i - 1][j] === Infinity) continue;
          const c = best[i - 1][j] + cost(i, j, k);
          if (c < best[i][k]) { best[i][k] = c; from[i][k] = j; }
        }
    }
    const ks = [];
    let k = P.length;
    for (let i = n - 1; i > 0; i--) { k = from[i][k]; ks.unshift(k); }
    bounds = ks.map((q) => ({ end: P[q].a, start: P[q].b, snapped: true }));
  } else {
    let cum = 0;
    for (let i = 0; i < n - 1; i++) {
      cum += lw[i];
      const rt = real((cum / total) * speechTotal);
      bounds.push({ end: rt, start: rt, snapped: false });
    }
  }
  const first = segs[0]?.[0] ?? 0;
  for (let i = 0; i < lines.length; i++) {
    const s = i === 0 ? first : bounds[i - 1].start;
    const e = i === lines.length - 1 ? (segs.at(-1)?.[1] ?? dur) : bounds[i].end;
    const w = wts[i];
    const sum = w.reduce((a, b) => a + b, 0) || 1;
    let acc = 0;
    const wt = words[i].map((word, k) => {
      const at = s + ((e - s) * acc) / sum;
      acc += w[k];
      return { w: word, t: +at.toFixed(2) };
    });
    const ratio = speechIn(s, e) / (lw[i] * rate); // < 0.6 or > 1.6: the line probably shares a pause with its neighbour
    out.lines.push({ i: i + 1, text: lines[i], start: +s.toFixed(2), end: +e.toFixed(2), snapped: (i === 0 || bounds[i - 1].snapped) && ratio > 0.6 && ratio < 1.6, fit: +ratio.toFixed(2), words: wt });
  }
}

const tf = path.join(p.edit, "timing.json");
writeJson(tf, out);
console.log(`VO ${voName}: ${dur}s = ${out.frames} frames, ${segs.length} speech runs, ${inner.length} pauses. RMS -> ${p.rms}`);
for (const l of out.lines) console.log(`${String(l.i).padStart(2)} ${l.start.toFixed(2).padStart(6)}-${l.end.toFixed(2).padEnd(6)} ${l.snapped ? " " : "~"} ${l.text}`);
console.log(`timing -> ${tf}${out.lines.some((l) => !l.snapped) ? "   (~ = doubtful: no clean pause or odd speed; check this line and its neighbours)" : ""}`);
