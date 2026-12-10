import "server-only";
import type { Metadata } from "next";
import type { AwardRow, Settings } from "@/lib/content";
import { category, type FullPost, type Post } from "@/lib/blog";
import { LANGS, LOCALES, DEFAULT_LOCALE, alternatesFor, type Locale } from "@/i18n/config";
import { SEO } from "@/i18n/seo";

// Canonical origin: SITE_URL, else the Vercel production host (never a per-deployment preview URL), else localhost in dev.
const PROD_HOST = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE = (process.env.SITE_URL || (PROD_HOST ? `https://${PROD_HOST}` : process.env.NODE_ENV === "production" ? "https://zainabansell.com" : "http://localhost:3000")).replace(/\/$/, "");
export const abs = (p: string) => (/^https?:\/\//.test(p) ? p : `${SITE}${p.startsWith("/") ? "" : "/"}${p}`);
export const PORTRAIT = "/images/profile/portrait-hero-2026.jpg";
export const TWITTER = "@zainabansell";

export const ID = {
  person: `${SITE}/#person`,
  site: `${SITE}/#website`,
  zta: `${SITE}/#zara-tanzania-adventures`,
  wildCamps: `${SITE}/#zara-tanzania-wild-camps`,
  charity: `${SITE}/#zara-tanzania-charity`,
};

const KNOWS_ABOUT = ["Sustainable tourism", "Women's empowerment", "Hospitality investment", "Mentorship", "International tourism partnerships", "Kilimanjaro expeditions", "Wildlife safaris", "Community development"];

export const pageTitle = (locale: Locale, slug: string, fallback: string) => SEO[locale].titles[slug] ?? fallback;
export const langPath = (locale: Locale, path: string) => `/${locale}${path === "/" ? "" : path}`;

// ---------- site-wide graph (rendered once in the root layout) ----------
export function siteGraph(s: Settings, awards: AwardRow[], locale: Locale) {
  const seo = SEO[locale];
  const person = {
    "@type": "Person",
    "@id": ID.person,
    name: "Zainab Ansell",
    alternateName: ["Mama Zara", seo.siteName].filter((v, i, a) => a.indexOf(v) === i),
    url: SITE,
    image: { "@type": "ImageObject", url: abs(PORTRAIT), caption: "Zainab Ansell, known as Mama Zara" },
    description: s.bioShort || seo.entity,
    jobTitle: "Founder and CEO",
    nationality: { "@type": "Country", name: "Tanzania" },
    homeLocation: { "@type": "Place", name: "Tanzania", address: { "@type": "PostalAddress", addressCountry: "TZ" } },
    knowsLanguage: ["en", "sw"],
    knowsAbout: KNOWS_ABOUT,
    worksFor: [{ "@id": ID.zta }, { "@id": ID.wildCamps }, { "@id": ID.charity }],
    award: awards.slice(0, 12).map((a) => `${a.title}, ${a.by} (${a.year})`),
    email: s.email ? `mailto:${s.email}` : undefined,
    telephone: s.phone || undefined,
    sameAs: s.social.map((x) => x.href).concat(["https://zaratanzaniaadventures.com/", "https://tanzaniawildcamps.com/", "https://zaratanzaniacharity.org/"]),
  };
  const area = { "@type": "Country", name: "Tanzania" };
  const zta = { "@type": ["TravelAgency", "Organization"], "@id": ID.zta, name: "Zara Tanzania Adventures", alternateName: ["Zara Tours"], url: "https://zaratanzaniaadventures.com/", foundingDate: "1986", founder: { "@id": ID.person }, areaServed: area, description: "Tanzanian tour operator specialising in Kilimanjaro expeditions, wildlife safaris and end-to-end travel logistics." };
  const wildCamps = { "@type": "Organization", "@id": ID.wildCamps, name: "Zara Tanzania Wild Camps", alternateName: ["Zara Properties"], url: "https://tanzaniawildcamps.com/", foundingDate: "1995", founder: { "@id": ID.person }, areaServed: area, description: "Hospitality company developing and managing lodges and safari camps across the Serengeti, Ngorongoro and Kilimanjaro areas." };
  const charity = { "@type": ["NGO", "Organization"], "@id": ID.charity, name: "Zara Tanzania Charity", url: "https://zaratanzaniacharity.org/", foundingDate: "2009", founder: { "@id": ID.person }, areaServed: area, description: "Registered NGO in Tanzania supporting education, women's empowerment and community development." };
  const site = {
    "@type": "WebSite", "@id": ID.site, url: SITE, name: "Zainab Ansell", description: seo.entity, inLanguage: LANGS[locale].tag, publisher: { "@id": ID.person }, about: { "@id": ID.person },
    availableLanguage: LOCALES.map((l) => LANGS[l].tag),
  };
  return { "@context": "https://schema.org", "@graph": [person, site, zta, wildCamps, charity] };
}

// ---------- per-page nodes ----------
export const breadcrumb = (items: { name: string; url: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.url) })),
});

export function pageNode(o: { locale: Locale; slug: string; title: string; description: string; kind?: string }) {
  const path = langPath(o.locale, o.slug === "home" ? "/" : `/${o.slug}`);
  const url = abs(path);
  const crumbs = o.slug === "home" ? [{ name: SEO[o.locale].crumbs.home, url: path }] : [{ name: SEO[o.locale].crumbs.home, url: langPath(o.locale, "/") }, { name: o.title, url: path }];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": o.kind ?? "WebPage",
        "@id": `${url}#webpage`,
        url, name: o.title, description: o.description, inLanguage: LANGS[o.locale].tag,
        isPartOf: { "@id": ID.site },
        about: { "@id": ID.person },
        ...(o.kind === "ProfilePage" ? { mainEntity: { "@id": ID.person } } : {}),
        primaryImageOfPage: { "@type": "ImageObject", url: abs(`/${o.locale}/og/page/${o.slug}`) },
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      { "@id": `${url}#breadcrumb`, ...breadcrumb(crumbs) },
    ],
  };
}

export const awardsListNode = (awards: AwardRow[], locale: Locale, slug: string) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Honours and awards received by Zainab Ansell",
  url: abs(langPath(locale, `/${slug}`)),
  numberOfItems: awards.length,
  itemListElement: awards.map((a, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: `${a.title}, ${a.by} (${a.year})`,
    description: [a.place, a.note].filter(Boolean).join(". "),
    ...(a.source ? { url: a.source } : {}),
  })),
});

export function storyListNode(posts: Post[], page: number, locale: Locale) {
  const path = langPath(locale, page > 1 ? `/notes/page/${page}` : "/notes");
  const url = abs(path);
  const seo = SEO[locale];
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "CollectionPage", "@id": `${url}#webpage`, url, name: seo.titles.notes, isPartOf: { "@id": ID.site }, about: { "@id": ID.person }, inLanguage: LANGS[locale].tag, breadcrumb: { "@id": `${url}#breadcrumb` } },
      { "@id": `${url}#breadcrumb`, ...breadcrumb([{ name: seo.crumbs.home, url: langPath(locale, "/") }, { name: seo.crumbs.notes, url: langPath(locale, "/notes") }]) },
      // Stories live at one canonical English address.
      { "@type": "ItemList", itemListElement: posts.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/en/notes/${p.slug}`), name: p.title })) },
    ],
  };
}

export function articleNode(post: FullPost, title: string, locale: Locale) {
  const url = abs(`/en/notes/${post.slug}`);
  const words = post.html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  const seo = SEO[locale];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: title, description: post.excerpt, url, mainEntityOfPage: url,
        datePublished: post.date, dateModified: post.updated || post.date,
        image: [post.image ?? abs(`/en/og/story/${post.slug}`)],
        about: { "@id": ID.person },
        isPartOf: { "@id": ID.site },
        articleSection: category(post.title), inLanguage: "en", wordCount: words,
        sameAs: post.url,
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      { "@id": `${url}#breadcrumb`, ...breadcrumb([{ name: seo.crumbs.home, url: langPath(locale, "/") }, { name: seo.crumbs.notes, url: langPath(locale, "/notes") }, { name: title, url: langPath(locale, `/notes/${post.slug}`) }]) },
    ],
  };
}

// ---------- metadata helper ----------
export const ROBOTS = { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } } as const;
export const shorten = (t: string, max: number) => (t.length <= max ? t : t.slice(0, max - 1).replace(/\s+\S*$/, "") + "…");
// Title, description, canonical + hreflang, Open Graph and Twitter in one place, so every page shares the same shape.
export function pageMetadata(o: { locale: Locale; path: string; title: string; ogTitle?: string; description: string; image?: string; imageAlt?: string; type?: "website" | "article"; canonical?: string; noindex?: boolean; extra?: Record<string, unknown> }): Metadata {
  const alt = alternatesFor(o.locale, o.path);
  const img = o.image ?? `/${o.locale}/og/page/${o.path === "/" ? "home" : o.path.slice(1).split("/")[0]}`;
  const images = [{ url: img, width: 1200, height: 630, alt: o.imageAlt ?? o.title }];
  const canonical = o.canonical ?? alt.canonical;
  return {
    title: { absolute: o.title },
    description: o.description,
    alternates: { canonical, ...(o.canonical ? {} : { languages: alt.languages }), types: { "application/rss+xml": "/feed.xml" } },
    robots: o.noindex ? { index: false, follow: true } : ROBOTS,
    openGraph: {
      title: o.ogTitle ?? o.title, description: o.description, url: canonical, type: o.type ?? "website", siteName: "Zainab Ansell",
      locale: LANGS[o.locale].og, alternateLocale: LOCALES.filter((l) => l !== o.locale).map((l) => LANGS[l].og), images, ...(o.extra ?? {}),
    },
    twitter: { card: "summary_large_image", title: o.ogTitle ?? o.title, description: o.description, images: images.map((i) => i.url), site: TWITTER, creator: TWITTER },
  };
}

export { DEFAULT_LOCALE };
