import "server-only";
import { cacheLife } from "next/cache";
import { createReader } from "@keystatic/core/reader";
import keystaticConfig from "../../keystatic.config";
import type { Block } from "@/blocks/types";
import { getLocale } from "@/i18n/server";
import type { Locale } from "@/i18n/config";

// Translations live in src/i18n/content/<locale>.json as flat "path → text" maps. English is the source of truth in /content,
// and any string without a translation falls back to it, so a half-translated language never breaks a page.
type Overlay = Record<string, string>;
const OVERLAYS: Record<Exclude<Locale, "en">, () => Promise<Overlay>> = {
  sw: () => import("@/i18n/content/sw.json").then((m) => m.default as Overlay),
  fr: () => import("@/i18n/content/fr.json").then((m) => m.default as Overlay),
  ar: () => import("@/i18n/content/ar.json").then((m) => m.default as Overlay),
  zh: () => import("@/i18n/content/zh.json").then((m) => m.default as Overlay),
};
async function overlayFor(locale: Locale): Promise<Overlay> {
  return locale === "en" ? {} : OVERLAYS[locale]();
}
function localize<T>(value: T, prefix: string, map: Overlay): T {
  if (typeof value === "string") return (map[prefix] ?? value) as T;
  if (Array.isArray(value)) return value.map((v, i) => localize(v, `${prefix}.${i}`, map)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, localize(v, `${prefix}.${k}`, map)])) as T;
  }
  return value;
}

// All site content lives in /content (JSON, edited via /keystatic or by hand) and is read at build time.
// Stories come separately from Blogspot (src/lib/blog.ts).
const reader = createReader(process.cwd(), keystaticConfig);

// ---------- Settings ----------
export type Settings = {
  name: string; alias: string; since: number; location: string;
  email: string; phone: string; phoneHref: string;
  social: { label: string; href: string }[];
  nav: { label: string; href: string }[];
  bioShort: string; bioFacts: string[];
};

export async function getSettings(forLocale?: Locale): Promise<Settings> {
  "use cache";
  if (process.env.NODE_ENV === "production") cacheLife("max");
  else cacheLife("seconds"); // local edits show up quickly
  const s = await reader.singletons.settings.read();
  if (!s) throw new Error("content/settings.json is missing. Run `npm run content:seed`.");
  const map = await overlayFor(forLocale ?? (await getLocale()));
  const out = {
    name: s.name, alias: s.alias, since: s.since ?? 1986, location: s.location,
    email: s.email, phone: s.phone, phoneHref: s.phoneHref,
    social: s.social.map((x) => ({ label: x.label, href: x.href ?? "" })),
    nav: s.nav.map((x) => ({ label: x.label, href: x.href })),
    bioShort: s.bioShort, bioFacts: [...s.bioFacts],
  };
  return {
    ...out,
    location: localize(out.location, "settings.location", map),
    nav: localize(out.nav, "settings.nav", map),
    bioShort: localize(out.bioShort, "settings.bioShort", map),
    bioFacts: localize(out.bioFacts, "settings.bioFacts", map),
  };
}

// ---------- Pages ----------
export type SitePage = { slug: string; title: string; description: string; blocks: Block[] };

export async function getPage(slug: string, forLocale?: Locale): Promise<SitePage | null> {
  "use cache";
  if (process.env.NODE_ENV === "production") cacheLife("max");
  else cacheLife("seconds"); // local edits show up quickly
  const p = await reader.collections.pages.read(slug);
  if (!p) return null;
  const map = await overlayFor(forLocale ?? (await getLocale()));
  const blocks: Block[] = p.blocks.map((b, i) => ({
    id: `${i}-${b.discriminant}`, type: b.discriminant,
    data: localize(b.value as Record<string, unknown>, `pages.${slug}.blocks.${i}`, map),
  }));
  return { slug, title: localize(p.title, `pages.${slug}.title`, map), description: localize(p.description, `pages.${slug}.description`, map), blocks };
}

export async function getPageSlugs(): Promise<string[]> {
  "use cache";
  if (process.env.NODE_ENV === "production") cacheLife("max");
  else cacheLife("seconds"); // local edits show up quickly
  return (await reader.collections.pages.list()).filter((s) => s !== "home");
}

// ---------- Collections ----------
export type AwardRow = { id: string; year: number; title: string; by: string; place: string; note: string; source: string };
export type MomentRow = { id: string; when: string; title: string; body: string; source: string };

export async function getAwards(forLocale?: Locale): Promise<AwardRow[]> {
  "use cache";
  if (process.env.NODE_ENV === "production") cacheLife("max");
  else cacheLife("seconds"); // local edits show up quickly
  const rows = await reader.collections.awards.all();
  const map = await overlayFor(forLocale ?? (await getLocale()));
  return rows
    .map((r) => ({ id: r.slug, order: r.entry.order ?? 0, year: r.entry.year, title: r.entry.title, by: r.entry.by, place: r.entry.place, note: r.entry.note, source: r.entry.source ?? "" }))
    .sort((a, b) => a.order - b.order || b.year - a.year)
    .map(({ id, year, title, by, place, note, source }) => ({
      id, year, source,
      title: localize(title, `awards.${id}.title`, map), by: localize(by, `awards.${id}.by`, map),
      place: localize(place, `awards.${id}.place`, map), note: localize(note, `awards.${id}.note`, map),
    }));
}

export async function getMoments(forLocale?: Locale): Promise<MomentRow[]> {
  "use cache";
  if (process.env.NODE_ENV === "production") cacheLife("max");
  else cacheLife("seconds"); // local edits show up quickly
  const rows = await reader.collections.moments.all();
  const map = await overlayFor(forLocale ?? (await getLocale()));
  return rows
    .map((r) => ({ id: r.slug, order: r.entry.order ?? 0, when: r.entry.when, title: r.entry.title, body: r.entry.body, source: r.entry.source ?? "" }))
    .sort((a, b) => a.order - b.order)
    .map(({ id, when, title, body, source }) => ({
      id, source,
      when: localize(when, `moments.${id}.when`, map), title: localize(title, `moments.${id}.title`, map), body: localize(body, `moments.${id}.body`, map),
    }));
}
