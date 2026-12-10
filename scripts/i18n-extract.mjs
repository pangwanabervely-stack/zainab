// Lists every translatable English string as a flat "path → text" map (the same keys content.ts looks up).
// Usage: node scripts/i18n-extract.mjs > /tmp/en-strings.json
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const SKIP = new Set(["image", "images", "source", "href", "linkHref", "buttonHref", "primaryHref", "secondaryHref", "keyword", "ratio", "align", "side", "tone", "width", "style", "url", "year", "value", "discriminant", "order", "phone", "phoneHref", "email", "name", "alias", "social"]);
const out = {};
const walk = (v, path, key) => {
  if (typeof v === "string") { if (v.trim() && !SKIP.has(key) && !/^(https?:|\/|mailto:|tel:)/.test(v)) out[path] = v; return; }
  if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${path}.${i}`, key));
  if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`, k);
};
const read = (f) => JSON.parse(readFileSync(f, "utf8"));
const settings = read("content/settings.json");
for (const k of ["location", "bioShort", "bioFacts"]) walk(settings[k], `settings.${k}`, k);
settings.nav.forEach((n, i) => { out[`settings.nav.${i}.label`] = n.label; });
for (const f of readdirSync("content/pages")) {
  const slug = f.replace(".json", "");
  const p = read(join("content/pages", f));
  out[`pages.${slug}.title`] = p.title; out[`pages.${slug}.description`] = p.description;
  p.blocks.forEach((b, i) => walk(b.value, `pages.${slug}.blocks.${i}`, "value"));
}
for (const [dir, fields] of [["awards", ["title", "by", "place", "note"]], ["moments", ["when", "title", "body"]]]) {
  for (const f of readdirSync(`content/${dir}`)) {
    const slug = f.replace(".json", ""); const r = read(join(`content/${dir}`, f));
    for (const k of fields) if (r[k]) out[`${dir}.${slug}.${k}`] = String(r[k]);
  }
}
console.log(JSON.stringify(out, null, 1));
