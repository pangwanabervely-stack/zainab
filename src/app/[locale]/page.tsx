import type { Metadata } from "next";
import PageView from "@/components/PageView";
import { getPage } from "@/lib/content";
import { getLocale } from "@/i18n/server";
import { SEO } from "@/i18n/seo";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [p, locale] = await Promise.all([getPage("home"), getLocale()]);
  return pageMetadata({ locale, path: "/", title: SEO[locale].titles.home, description: p?.description ?? SEO[locale].entity });
}

export default function Home() {
  return <PageView slug="home" />;
}
