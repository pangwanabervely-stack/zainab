import type { Metadata } from "next";
import { Suspense } from "react";
import PageView from "@/components/PageView";
import { getPage, getPageSlugs } from "@/lib/content";
import { pageMetadata, pageTitle } from "@/lib/seo";
import { getLocale } from "@/i18n/server";

export async function generateStaticParams() {
  return (await getPageSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [p, locale] = await Promise.all([getPage(slug), getLocale()]);
  return p ? pageMetadata({ locale, path: `/${slug}`, title: pageTitle(locale, slug, p.title), description: p.description }) : {};
}

async function Content({ params }: { params: PageProps<"/[locale]/[slug]">["params"] }) {
  const { slug } = await params;
  return <PageView slug={slug} />;
}

export default function Page({ params }: PageProps<"/[locale]/[slug]">) {
  return (
    <Suspense fallback={<div className="page-load" aria-busy="true" />}>
      <Content params={params} />
    </Suspense>
  );
}
