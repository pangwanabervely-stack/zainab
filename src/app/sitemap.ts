import type { MetadataRoute } from "next";
import { getPageSlugs } from "@/lib/content";
import { getPosts } from "@/lib/blog";
import { LANGS, LOCALES } from "@/i18n/config";
import { SITE } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE;
  const [slugs, posts] = await Promise.all([getPageSlugs(), getPosts()]);
  const paths: { path: string; priority: number; changeFrequency: "monthly" | "weekly" | "yearly"; lastModified?: string }[] = [
    { path: "", priority: 1, changeFrequency: "monthly" },
    ...slugs.map((s) => ({ path: `/${s}`, priority: 0.7, changeFrequency: "monthly" as const })),
    ...Array.from({ length: Math.max(Math.ceil(posts.length / 12) - 1, 0) }, (_, i) => ({ path: `/notes/page/${i + 2}`, priority: 0.5, changeFrequency: "weekly" as const })),
  ];
  const stories = posts.map((p) => ({ url: `${base}/en/notes/${p.slug}`, lastModified: p.date, priority: 0.6, changeFrequency: "yearly" as const }));
  // One entry per language, each pointing at its translations (hreflang).
  return [...paths.flatMap(({ path, ...rest }) =>
    LOCALES.map((l) => ({
      url: `${base}/${l}${path}`,
      ...rest,
      alternates: { languages: Object.fromEntries(LOCALES.map((x) => [LANGS[x].tag, `${base}/${x}${path}`])) },
    })),
  ), ...stories];
}
