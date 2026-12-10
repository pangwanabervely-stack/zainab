import { getPosts, tidyTitle } from "@/lib/blog";
import { SITE, abs } from "@/lib/seo";
import { SEO } from "@/i18n/seo";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);

// RSS 2.0 of the stories: a standard discovery channel for readers, aggregators and AI crawlers.
export async function GET() {
  const posts = await getPosts();
  const items = posts.map((p) => `    <item>
      <title>${esc(tidyTitle(p.title))}</title>
      <link>${abs(`/en/notes/${p.slug}`)}</link>
      <guid isPermaLink="true">${abs(`/en/notes/${p.slug}`)}</guid>
      <pubDate>${new Date(p.date + "T00:00:00Z").toUTCString()}</pubDate>
      <description>${esc(p.excerpt)}</description>${p.image ? `\n      <enclosure url="${esc(p.image)}" type="image/jpeg" length="0" />` : ""}
    </item>`).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>News &amp; Stories from Zainab Ansell</title>
    <link>${SITE}/en/notes</link>
    <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml" />
    <description>${esc(SEO.en.feedDesc)}</description>
    <language>en</language>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=3600, s-maxage=86400" } });
}
