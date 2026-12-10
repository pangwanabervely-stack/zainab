import "server-only";
import sanitizeHtml from "sanitize-html";
import { cacheLife, cacheTag } from "next/cache";
import { BLOG } from "@/content/site";
import { LANGS, type Locale } from "@/i18n/config";

export type Post = { slug: string; title: string; date: string; url: string; excerpt: string; image?: string };
export type FullPost = Post & { html: string; updated: string };

type Entry = {
  id: { $t: string };
  title?: { $t?: string };
  summary?: { $t?: string };
  content?: { $t?: string };
  published?: { $t?: string };
  updated?: { $t?: string };
  link: { rel: string; href: string }[];
  "media$thumbnail"?: { url?: string };
};
type IndexItem = Post & { id: string; updated: string };

const SMALL = new Set(["of", "the", "at", "in", "and", "for", "to", "a", "by", "on", "as", "with", "her", "his"]);
const ABOUT_HER = /zainab|ansell|mama zara/i;
const FEED = `${BLOG}/feeds/posts`;
const PAGE = 100; // page size that pages cleanly (150 returns 149 and skips entries)

export function category(title: string) {
  if (/honou?r|award|champion|recogni[sz]ed|winner/i.test(title)) return "Recognition";
  if (/earth day|tree|clean/i.test(title)) return "Impact";
  return "Story";
}

// Only hosts that next.config allows. Video posts use a YouTube thumbnail; anything unknown is dropped rather than crashing the page.
function bigImage(u?: string) {
  if (!u) return undefined;
  const yt = u.match(/^https?:\/\/img\.youtube\.com\/vi\/([\w-]{11})\//);
  if (yt) return `https://i.ytimg.com/vi/${yt[1]}/hqdefault.jpg`;
  try {
    const h = new URL(u).hostname;
    if (!h.endsWith(".googleusercontent.com") && h !== "i.ytimg.com") return undefined;
  } catch {
    return undefined;
  }
  return u.replace(/=s72[^/]*$/, "=w1600").replace(/\/s72-[^/]*\//, "/w1600/");
}

const plain = (html: string) =>
  html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "’").replace(/\s+/g, " ").trim();

const norm = (s: string) => plain(s).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

function articleHtml(raw: string, title: string) {
  let html = sanitizeHtml(raw.replace(/(?:&nbsp;|\u00a0)+/g, " "), {
    allowedTags: ["p", "br", "h1", "h2", "h3", "h4", "strong", "b", "em", "i", "u", "ul", "ol", "li", "blockquote", "a", "img", "figure", "figcaption", "table", "thead", "tbody", "tr", "td", "th", "hr", "iframe", "div", "span"],
    allowedAttributes: { a: ["href", "rel", "target"], img: ["src", "alt", "loading"], iframe: ["src", "title"], td: ["colspan", "rowspan"], th: ["colspan", "rowspan"] },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedIframeHostnames: ["www.youtube.com", "www.youtube-nocookie.com", "player.vimeo.com"],
    transformTags: {
      a: (_t, a) => ({ tagName: "a", attribs: { href: a.href ?? "", rel: "noopener noreferrer", target: "_blank" } }),
      img: (_t, a) => ({ tagName: "img", attribs: { src: a.src ? (bigImage(a.src) ?? a.src) : "", alt: a.alt ?? "", loading: "lazy" } }),
      b: "strong",
      i: "em",
      h1: "h2", // the page already renders the article title as the only H1
    },
    // Whitespace-only spans carry the spaces between words, so only empty blocks are dropped.
    exclusiveFilter: (f) => (f.tag === "div" || f.tag === "p") && !f.text.trim() && !f.mediaChildren.length,
  });
  // Drop a leading copy of the title (the page renders its own heading).
  const m = html.match(/^\s*<(h[1-6]|p|div|strong|span)[^>]*>([\s\S]*?)<\/\1>/);
  if (m && norm(m[2]) === norm(title)) html = html.slice(m[0].length);
  // Blogger posts type bullets by hand ("•Item") and fake headings with bold paragraphs; give both real markup.
  html = html.replace(/<p>\s*<strong>([^<]{3,90})<\/strong>\s*<\/p>/g, (_m, t) => (/^\s*[•·▪]/.test(t) ? _m : `<h2>${t.trim()}</h2>`));
  const lead = "(?:\\s|<(?!\\/p)[^>]*>)*";
  html = html.replace(new RegExp(`(?:<p>${lead}[•·▪][\\s\\S]*?<\\/p>\\s*)+`, "g"), (run) =>
    "<ul>" + [...run.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => `<li>${m[1].replace(/^((?:\s|<[^>]*>)*)[•·▪]\s*/, "$1")}</li>`).join("") + "</ul>");
  // Short unpunctuated line followed by a full paragraph = a section heading typed as plain text.
  html = html.replace(/<p>([\s\S]*?)<\/p>(?=\s*(<p>[\s\S]*?<\/p>))/g, (m, inner: string, next: string) => {
    const t = plain(inner);
    const words = t.split(" ").filter((w) => !SMALL.has(w.toLowerCase()));
    const titleCase = words.length >= 2 && words.every((w) => /^[A-Z0-9&“"]/.test(w)) && t.length <= 60;
    const ok = t.length >= 8 && t.length <= 70 && /^[A-Z0-9]/.test(t) && !/[.,:;!?”"’)]$/.test(t);
    return ok && (titleCase || plain(next).length > 90) ? `<h2>${t}</h2>` : m;
  });
  // Imported Blogger posts occasionally contain a bare internal Notes path as visible link text.
  html = html.replace(/<a\b[^>]*>\s*\/(?:en\/)?notes\/[^<]*<\/a>/gi, "");
  html = html.replace(/\bMs\.?\s+(?=Zainab\b)/g, "");
  html = html.replace(/\bFounder\s+(?:and|&)\s+Director\b/gi, "Founder and CEO");
  html = html.replace(/\bFounder\s+(?:and|&)\s+Visionary\b/gi, "Founder and CEO");
  html = html.replace(/\bvisionary director\b/gi, "Founder and CEO");
  html = html.replace(/\ba leading Taxpayers\b/g, "a leading taxpayer");
  return html.trim();
}

// Card excerpt: drop a repeated title, stray site paths/URLs and a leading "Introduction:" label; only add "…" when it was really cut.
function cleanExcerpt(text: string, title: string) {
  let e = text;
  for (const t of [title, tidyTitle(title)]) if (norm(e).startsWith(norm(t)) && e.toLowerCase().startsWith(t.toLowerCase())) { e = e.slice(t.length); break; }
  e = e.replace(/\/(?:en\/)?notes\/[\w-]+/g, "").replace(/https?:\/\/\S+/g, "")
    .replace(/\bMs\.?\s+(?=Zainab\b)/g, "").replace(/\bFounder\s+(?:and|&)\s+Director\b/gi, "Founder and CEO")
    .replace(/^[\s.,:;–-]+/, "").replace(/^(?:Introduction|Overview|Summary)\s*[:–-]\s*/i, "").replace(/\s+/g, " ").trim();
  e = e.replace(/\ba leading Taxpayers\b/g, "a leading taxpayer");
  return e.length > 190 ? e.slice(0, 190).replace(/\s+\S*$/, "") + "…" : e;
}

// Meta description: the first one or two complete sentences of the first paragraph, at most ~158 characters.
export function leadSentence(html: string, fallback: string, max = 158) {
  const text = plain(html.match(/<p[^>]*>([\s\S]*?)<\/p>/i)?.[1] ?? "");
  if (!text) return fallback;
  let out = "";
  for (const s of text.split(/(?<=[.!?])\s+/)) {
    const next = out ? `${out} ${s}` : s;
    if (next.length > max) { if (!out) out = next.slice(0, max - 1).replace(/\s+\S*$/, "") + "…"; break; }
    out = next;
    if (out.length >= 70) break;
  }
  return out || fallback;
}

const slugOf = (url: string) => url.split("/").pop()!.replace(/\.html$/, "");

// Blogger truncates titles into URLs, so two posts can share a slug. Keep the first as-is; suffix later ones with year-month.
function uniqueSlug(url: string, seen: Set<string>) {
  const base = slugOf(url);
  let slug = base;
  if (seen.has(slug)) {
    const m = url.match(/\/(\d{4})\/(\d{2})\//);
    slug = m ? `${base}-${m[1]}-${m[2]}` : `${base}-2`;
    for (let n = 3; seen.has(slug); n++) slug = `${base}-${n}`;
  }
  seen.add(slug);
  return slug;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- Blogger feed JSON, read defensively by callers
const getJson = async (url: string, tries = 3): Promise<any> => {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error(`Blogger feed ${r.status}`);
    return await r.json();
  } catch (e) {
    if (tries <= 1) throw e;
    await new Promise((res) => setTimeout(res, 800));
    return getJson(url, tries - 1);
  }
};

// Lightweight index (titles, dates, thumbnails, short summaries) of the posts about her. ~7x smaller than the full-content feed.
// Throws on failure so a bad fetch is never cached; getPosts() turns that into an empty list.
async function loadIndex(): Promise<IndexItem[]> {
  "use cache";
  cacheTag("posts");
  cacheLife("hours");
  const first = await getJson(`${FEED}/summary?alt=json&max-results=${PAGE}&start-index=1`);
  const total = Number(first.feed?.["openSearch$totalResults"]?.$t ?? 0);
  const starts: number[] = [];
  for (let i = PAGE + 1; i <= total; i += PAGE) starts.push(i);
  const rest = await Promise.all(starts.map((i) => getJson(`${FEED}/summary?alt=json&max-results=${PAGE}&start-index=${i}`)));
  const entries: Entry[] = [first, ...rest].flatMap((j) => j.feed?.entry ?? []);

  const seen = new Set<string>();
  const out: IndexItem[] = [];
  for (const e of entries) {
    const title = String(e.title?.$t ?? "").trim();
    const url = e.link.find((l) => l.rel === "alternate")?.href ?? "";
    if (!url || !ABOUT_HER.test(title)) continue;
    const text = plain(String(e.summary?.$t ?? ""));
    const excerpt = cleanExcerpt(text, title);
    out.push({
      id: e.id.$t.match(/post-(\d+)/)?.[1] ?? "",
      slug: uniqueSlug(url, seen),
      title,
      date: String(e.published?.$t ?? "").slice(0, 10),
      updated: String(e.updated?.$t ?? "").slice(0, 10),
      url,
      excerpt,
      image: bigImage(e["media$thumbnail"]?.url),
    });
  }
  return out.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

// One article's sanitised HTML, cached per post so the index never carries article bodies.
async function loadArticle(id: string, title: string): Promise<string> {
  "use cache";
  cacheTag("posts");
  cacheLife("hours");
  const j = await getJson(`${FEED}/default/${id}?alt=json`);
  return articleHtml(String(j.entry?.content?.$t ?? ""), title);
}

export async function getPosts(): Promise<Post[]> {
  try {
    return (await loadIndex()).map((p) => ({ slug: p.slug, title: p.title, date: p.date, url: p.url, excerpt: p.excerpt, image: p.image }));
  } catch {
    return [];
  }
}

export async function getPost(slug: string): Promise<FullPost | null> {
  try {
    const item = (await loadIndex()).find((p) => p.slug === slug);
    if (!item || !item.id) return null;
    return { slug: item.slug, title: item.title, date: item.date, updated: item.updated, url: item.url, excerpt: item.excerpt, image: item.image, html: await loadArticle(item.id, item.title) };
  } catch {
    return null;
  }
}

// Some post titles are typed in capitals; render them as normal title case.
export function tidyTitle(t: string) {
  const s = t.replace(/\s+/g, " ").trim()
    .replace(/\s*\/\s*/g, " / ")
    .replace(/\bMs\.?\s+(?=Zainab\b|Zara\b|Mama\b)/gi, "")
    .replace(/\b([A-Z][\w&’' ]{5,}?)\s+\1\b/g, "$1") // "Zara Tanzania Adventures Zara Tanzania Adventures"
    .replace(/\bFounder\s+(?:and|&)\s+Director\b/gi, "Founder and CEO")
    .replace(/\ba leading Taxpayers\b/g, "a leading taxpayer");
  if (s !== s.toUpperCase()) return s;
  return s.toLowerCase().split(" ").map((w, i) => (i > 0 && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(" ");
}

export function fmt(d: string, locale: Locale = "en") {
  return new Date(d + "T00:00:00Z").toLocaleDateString(LANGS[locale].tag, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

const key = (u: string) => u.replace(/^https?:\/\//, "").replace(/[?#].*$/, "").replace(/\/$/, "").toLowerCase();

// If a blogspot link points at a post we already show on the Notes page, return the internal /notes/ path instead.
export async function localHref(url: string): Promise<string> {
  if (!url || !/blogspot\./i.test(url)) return url;
  const k = key(url);
  const hit = (await getPosts()).find((p) => key(p.url) === k);
  return hit ? `/notes/${hit.slug}` : url;
}

// The post (with its photo) behind a blogspot link, if we have it.
export async function postFor(url: string): Promise<Post | undefined> {
  if (!url) return undefined;
  const k = key(url);
  return (await getPosts()).find((p) => key(p.url) === k);
}

export function readMinutes(html: string) {
  const words = html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

// Some blog posts are text-only. Where the site shows a picture for every story (home page), use a fitting photo of the site's own.
export function fallbackImage(title: string): string {
  if (/kilimanjaro|safari|tour operators?|market/i.test(title)) return "/images/profile/wildebeest.jpg";
  if (/honou?r|award|congrat|success|winner|champion/i.test(title)) return "/images/profile/trophy.jpg";
  return "/images/profile/portrait-garden.jpg";
}
