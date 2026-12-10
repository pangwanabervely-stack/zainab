// One-off: writes the starting content (from src/content/*) into /content as Keystatic JSON entries.
// Safe to re-run: existing files are never overwritten unless you pass --force.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { BLOCK_MAP, type Field } from "../src/blocks/spec";
import { defaultPages, defaultSettings } from "../src/content/pages";
import { awards, nav, social, timeline } from "../src/content/site";

const force = process.argv.includes("--force");
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function write(path: string, data: unknown) {
  if (existsSync(path) && !force) return console.log("kept   ", path);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(data, null, 2) + "\n");
  console.log("wrote  ", path);
}

const blank = (f: Field): unknown =>
  f.type === "media" ? null : f.type === "media-multi" || f.type === "strings" || f.type === "list" ? [] : f.type === "number" ? 0 : f.type === "bool" ? false : f.type === "select" ? f.options?.[0]?.value ?? "" : "";

function fill(fields: Field[], data: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of fields) {
    const v = data[f.key];
    if (v === undefined) out[f.key] = blank(f);
    else if (f.type === "list") out[f.key] = (v as Record<string, unknown>[]).map((it) => fill(f.fields ?? [], it));
    else out[f.key] = v;
  }
  return out;
}

write("content/settings.json", { ...defaultSettings, social, nav });

for (const p of defaultPages) {
  write(`content/pages/${p.slug}.json`, {
    title: p.title,
    description: p.description,
    blocks: p.blocks.map((b) => ({ discriminant: b.type, value: fill(BLOCK_MAP[b.type].fields, b.data) })),
  });
}
awards.forEach((a, i) => write(`content/awards/${slugify(a.title)}.json`, { title: a.title, year: a.year, by: a.by, place: a.place ?? "", note: a.note, source: a.source, order: i }));
timeline.forEach((m, i) => write(`content/moments/${slugify(m.title)}.json`, { title: m.title, when: m.when, body: m.body, source: m.source ?? "", order: i }));
