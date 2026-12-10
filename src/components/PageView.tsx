import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Blocks } from "@/blocks/render";
import JsonLd from "@/components/JsonLd";
import { getAwards, getPage } from "@/lib/content";
import { awardsListNode, pageNode, pageTitle } from "@/lib/seo";
import { getLocale } from "@/i18n/server";

async function Content({ slug }: { slug: string }) {
  const [page, locale] = await Promise.all([getPage(slug), getLocale()]);
  if (!page) notFound();
  const nodes: object[] = [pageNode({ locale, slug, title: pageTitle(locale, slug, page.title), description: page.description, kind: slug === "profile" ? "ProfilePage" : slug === "contact" ? "ContactPage" : slug === "recognition" || slug === "impact" || slug === "story" ? "WebPage" : "WebPage" })];
  if (slug === "recognition") nodes.push(awardsListNode(await getAwards(), locale, slug));
  return (
    <>
      <JsonLd data={nodes} />
      {["profile", "impact", "recognition"].includes(slug) && (
        <div className="w page-title"><h1 className="h1s">{page.title}</h1></div>
      )}
      <Blocks blocks={page.blocks} />
    </>
  );
}

export default function PageView({ slug }: { slug: string }) {
  return (
    <Suspense fallback={<div className="page-load" aria-busy="true" />}>
      <Content slug={slug} />
    </Suspense>
  );
}
