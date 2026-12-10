import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import NotesFront, { pageCount, pageHref } from "@/components/NotesFront";
import { getPosts } from "@/lib/blog";
import { getT } from "@/i18n/server";
import { pageMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  const pages = pageCount((await getPosts()).length);
  const params = Array.from({ length: Math.max(pages - 1, 0) }, (_, i) => ({ n: String(i + 2) }));
  return params.length ? params : [{ n: "2" }];
}

export async function generateMetadata({ params }: PageProps<"/[locale]/notes/page/[n]">): Promise<Metadata> {
  const { n } = await params;
  const { t, locale } = await getT();
  return pageMetadata({ locale, path: pageHref(Number(n)), title: `${t("notesPageTitle", { n })} | Zainab Ansell`, description: t("notesDek"), image: `/${locale}/og/page/notes` });
}

async function Content({ params }: { params: PageProps<"/[locale]/notes/page/[n]">["params"] }) {
  const n = Number((await params).n);
  const pages = pageCount((await getPosts()).length);
  if (!Number.isInteger(n) || n < 2 || n > pages) notFound();
  const { t } = await getT();
  return <NotesFront page={n} dek={t("notesDek")} />;
}

export default function Page({ params }: PageProps<"/[locale]/notes/page/[n]">) {
  return (
    <Suspense fallback={<div className="page-load" aria-busy="true" />}>
      <Content params={params} />
    </Suspense>
  );
}
