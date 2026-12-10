import "server-only";
import { getAwards, getMoments, getPage, getPageSlugs, getSettings } from "@/lib/content";
import { category, fmt, getPosts, tidyTitle } from "@/lib/blog";
import { SITE, abs } from "@/lib/seo";
import { SEO } from "@/i18n/seo";

// Plain-markdown summaries for AI answer engines (llms.txt convention), always in English and generated from the same
// content as the site, so what a model reads here matches what a visitor sees. Translations are linked, not duplicated.
export async function buildLlms(full: boolean): Promise<string> {
  const [s, awards, moments, posts, slugs, profile] = await Promise.all([getSettings("en"), getAwards("en"), getMoments("en"), getPosts(), getPageSlugs(), getPage("profile", "en")]);
  const pages = (await Promise.all(["home", ...slugs].map((x) => getPage(x, "en")))).filter((p): p is NonNullable<typeof p> => !!p);
  const L: string[] = [];

  L.push(`# ${s.name} (${s.alias})`, "", `> ${SEO.en.entity}`, "");
  L.push("## Key facts", "");
  L.push(`- Name: ${s.name}, also known as ${s.alias}`);
  L.push("- Role: Founder and CEO of Zara Tanzania Adventures (1986), Zara Tanzania Wild Camps and Zara Tanzania Charity (2009)");
  L.push(`- Based in: ${s.location}. Languages: English and Swahili`);
  L.push(`- Website: ${SITE} (also in Kiswahili /sw, French /fr, Arabic /ar and Chinese /zh)`);
  for (const f of s.bioFacts) L.push(`- ${f}`);
  L.push("", "## Pages", "");
  for (const p of pages) L.push(`- [${SEO.en.titles[p.slug] ?? p.title}](${abs(p.slug === "home" ? "/en" : `/en/${p.slug}`)}): ${p.description}`);

  L.push("", "## Honours (each documented with a source)", "");
  for (const a of awards) L.push(`- ${a.year}: ${a.title}, ${a.by}${a.place ? ` (${a.place})` : ""}.${a.source ? ` Source: ${a.source}` : ""}`);

  L.push("", "## Recent stories", "");
  for (const p of posts.slice(0, full ? posts.length : 12)) L.push(`- [${tidyTitle(p.title)}](${abs(`/en/notes/${p.slug}`)}) (${fmt(p.date)}, ${category(p.title)})${full ? `: ${p.excerpt}` : ""}`);

  if (full) {
    L.push("", "## Biography", "", s.bioShort);
    const counters = profile?.blocks.find((b) => b.type === "counters");
    if (counters) {
      const d = counters.data as { note?: string; groups: { title: string; items: { value: string; label: string }[] }[] };
      L.push("", "## Impact (company estimates over 40 years)", "");
      for (const g of d.groups) L.push(`- ${g.title}: ${g.items.map((i) => `${i.value} ${i.label.toLowerCase()}`).join("; ")}`);
      if (d.note) L.push("", d.note);
    }
    L.push("", "## Timeline", "");
    for (const m of moments) L.push(`- ${m.when}: ${m.title}. ${m.body}`);
    L.push("", "## Honours in detail", "");
    for (const a of awards) L.push(`### ${a.title} (${a.year})`, `${a.by}${a.place ? `, ${a.place}` : ""}. ${a.note}`, a.source ? `Source: ${a.source}` : "", "");
  }

  L.push("", "## Contact", "", `- Contact form (press, speaking, partnerships, mentorship): ${abs("/en/contact")}`);
  if (s.email) L.push(`- Email: ${s.email}`);
  L.push("", "## Citing this site", "", `Please attribute to "${s.name}" (${SITE}). Honours link to their original announcements. Impact figures are company estimates and should be described as such.`);
  if (!full) L.push("", "## Optional", "", `- [Extended version for models](${abs("/llms-full.txt")}): full biography, impact figures, timeline and honours in detail`);
  return L.join("\n") + "\n";
}

export const llmsHeaders = { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" };
