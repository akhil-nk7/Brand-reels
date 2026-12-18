// Every video gets its own world, made from its own topic, and enough life in it. This checks both.
//   node tools/reel/visuals.mjs EP09      compares the "look" in the episode JSON and the story file with all earlier videos
//   node tools/reel/visuals.mjs list      the looks used so far: don't come near them
// FIX = stops rendering (exit 1). LOOK = your judgement. review.mjs shows the result, render-episode.mjs refuses on FIX.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PROJECT } from "./lib.mjs";

const EPS = path.join(PROJECT, "src", "reel", "episodes"), STORY = path.join(PROJECT, "src", "reel", "story");
const num = (id) => +id.replace(/\D/g, "");
const load = () => fs.readdirSync(EPS).filter((f) => /\d\.json$/.test(f)).map((f) => JSON.parse(fs.readFileSync(path.join(EPS, f), "utf8"))).filter((e) => num(e.id) > 0).sort((a, b) => num(a.id) - num(b.id));
const SMALL = new Set("a an the of in on at to with and or from under over inside outside above below by for into its it is as big small large little old new one two three dark bright light warm cold cool soft open closed empty full front back side view made".split(" "));
const words = (s) => [...new Set((s ?? "").toLowerCase().match(/[\p{L}\p{M}]+/gu) ?? [])].filter((w) => w.length > 2 && !SMALL.has(w)).map((w) => w.replace(/(?<=..)(es|s)$/, ""));
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const near = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i])) < 42;
const codeOf = (id) => { const f = path.join(STORY, `${id.toLowerCase()}.tsx`); return fs.existsSync(f) ? fs.readFileSync(f, "utf8") : ""; };
const drawing = (code) => new Set(code.split("\n").map((l) => l.trim()).filter((l) => l.length > 60 && /<(path|rect|circle|ellipse|line|polygon|g)\b/.test(l)));

// How alive is it? Counted from the story file. Our liveliest reel has about 12 new character actions per 10 s, a flat one under 3.
export const liveliness = (code, end) => {
  const body = code.slice(Math.max(0, code.search(/ActorKey\[\]/)));
  const at = [...body.matchAll(/\{\s*at:\s*([\d.]+)/g)].map((m) => +m[1]).filter((t) => t <= end).sort((a, b) => a - b);
  const holds = [...at, end].slice(1).map((t, i) => [t - at[i], at[i]]).sort((a, b) => b[0] - a[0]);
  return { per10: end ? (at.length / end) * 10 : 0, moves: [...new Set([...body.matchAll(/move:\s*"(\w+)"/g)].map((m) => m[1]).filter((m) => m !== "stand"))], hold: holds[0] ?? [0, 0] };
};

export const checkVisuals = (id) => {
  const all = load(), ep = all.find((e) => e.id === id.toUpperCase());
  const fix = [], look = [];
  if (!ep) return { fix, look }; // the brand demo
  const L = ep.look ?? {}, code = codeOf(ep.id), before = all.filter((e) => num(e.id) < num(ep.id) && e.look?.place);
  if (!L.idea || !L.place || !L.light || !L.style) fix.push('"look" is not filled in: idea, place, light and style come from this video\'s own script (guide: references/worlds.md in the skill).');
  if ((L.objects ?? []).length < 5) fix.push(`"look.objects" needs 5 or more things you would really find in this story (has ${(L.objects ?? []).length}).`);
  const colours = (L.colours ?? []).filter((c) => /^#[0-9a-f]{6}$/i.test(c));
  if (colours.length < 4) fix.push(`"look.colours" needs 4 or more world colours as #RRGGBB, taken from the place itself (has ${colours.length}).`);
  if (/DRAW THIS PLACE/.test(code)) fix.push("The story file still has an empty DRAW THIS PLACE set.");
  if (L.sameWorldAs) look.push(`Same world as ${L.sameWorldAs} on purpose: only right if the person asked for a series.`);
  for (const e of before) {
    if (L.sameWorldAs === e.id) continue;
    const o = e.look, recent = before.slice(-4).includes(e), hard = recent ? fix : look;
    const place = words(L.place).filter((w) => words(o.place).includes(w));
    const things = (L.objects ?? []).filter((x) => (o.objects ?? []).some((y) => words(x).length && words(x).at(-1) === words(y).at(-1)));
    const same = colours.filter((c) => (o.colours ?? []).some((d) => near(c, d)));
    if (place.length >= 2 || (place.length === 1 && words(L.place).length <= 2)) hard.push(`The place is like ${e.id}'s ("${o.place}"): ${place.join(", ")}. Find another place for the same idea.`);
    if (things.length >= 3) hard.push(`${things.length} of the same things as ${e.id}: ${things.join(", ")}.`);
    if (colours.length && same.length / colours.length >= 0.6) hard.push(`The colours are almost ${e.id}'s (${same.join(" ")}). Take them from this place and its time of day.`);
  }
  if (code && ep.voEnd && !L.calm) {
    const v = liveliness(code, ep.voEnd);
    if ((L.cast ?? []).length < 2) fix.push('"look.cast" needs 2 or more things in this world that are alive (a face, a will, a reaction), besides the character.');
    if (v.per10 < 7) fix.push(`Too calm: ${v.per10.toFixed(1)} new character actions per 10 s. Aim for 10, at least 7 (a key on every word that changes something).`);
    if (v.moves.length < 3) fix.push(`The character only does: ${v.moves.join(", ") || "stand"}. Use at least 3 ways to travel (fly, slide, fall, walk, march).`);
    if (v.hold[0] > 3.5) look.push(`He does the same thing for ${v.hold[0].toFixed(1)} s from ${v.hold[1]} s. Give him something to do.`);
    const places = new Set(ep.scenes.map((s) => s.world)).size;
    if (places < Math.ceil(ep.voEnd / 20)) look.push(`Only ${places} places in ${Math.round(ep.voEnd)} s.`);
  }
  if (code) {
    const mine = drawing(code);
    for (const e of all.filter((x) => x.id !== ep.id && x.id !== L.sameWorldAs && num(x.id) < num(ep.id))) {
      const theirs = drawing(codeOf(e.id)), copied = [...mine].filter((l) => theirs.has(l));
      if (copied.length >= 4) fix.push(`${copied.length} drawn lines are copied from ${e.id}'s story. Draw this video's own things.`);
    }
    const used = colours.filter((c) => code.toLowerCase().includes(c.toLowerCase()));
    if (colours.length >= 4 && used.length < colours.length / 2) look.push(`Only ${used.length} of the ${colours.length} look colours are in the story file: is the drawing still the look you planned?`);
  }
  return { fix, look };
};

export const reportVisuals = (id) => {
  const { fix, look } = checkVisuals(id);
  for (const l of fix) console.log(`  FIX   ${l}`);
  for (const l of look) console.log(`  LOOK  ${l}`);
  if (!fix.length && !look.length) console.log(`${id.toUpperCase()}: its own look, nothing repeated`);
  return fix.length === 0;
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv[2];
  if (!a) { console.error("usage: node tools/reel/visuals.mjs EP09 | list"); process.exit(1); }
  if (a === "list") {
    const used = load().filter((e) => e.look?.place);
    if (!used.length) console.log("No looks used yet.");
    for (const { id, title, look: l } of used) console.log(`${id} "${title}"\n  place: ${l.place}\n  things: ${l.objects.join(", ")}\n  colours: ${l.colours.join(" ")}   light: ${l.light}\n  style: ${l.style}`);
  } else if (!reportVisuals(a)) process.exit(1);
}
