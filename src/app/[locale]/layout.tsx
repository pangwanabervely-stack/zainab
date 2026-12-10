import type { Metadata, Viewport } from "next";
import { Fraunces, Inter, Noto_Sans_Arabic } from "next/font/google";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Header, Footer } from "@/components/Chrome";
import Year from "@/components/Year";
import { getSettings } from "@/lib/content";
import Interactions from "@/components/Interactions";
import { LANGS, LOCALES, isLocale } from "@/i18n/config";
import { SEO } from "@/i18n/seo";
import { ROBOTS, TWITTER, SITE, siteGraph } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import { getAwards } from "@/lib/content";
import { getLocale } from "@/i18n/server";
import "../globals.css";
import "../lux.css";

const serif = Fraunces({ variable: "--font-serif", subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz", "SOFT"], display: "swap" });
const sans = Inter({ variable: "--font-sans", subsets: ["latin"] });
// Not preloaded: only Arabic pages use it, and the browser fetches it there by itself.
const arabic = Noto_Sans_Arabic({ variable: "--font-ar", subsets: ["arabic"], display: "swap", preload: false });

const SITE_DESC: Record<string, string> = {
  en: "Zainab Ansell, known as Mama Zara: tourism pioneer, mentor and champion of women in Tanzania since 1986. Founder of Zara Tanzania Adventures, Zara Tanzania Wild Camps and Zara Tanzania Charity.",
  sw: "Zainab Ansell, anayejulikana kama Mama Zara: mwanzilishi wa utalii, mshauri na mtetezi wa wanawake nchini Tanzania tangu 1986. Mwanzilishi wa Zara Tanzania Adventures, Zara Tanzania Wild Camps na Zara Tanzania Charity.",
  fr: "Zainab Ansell, connue sous le nom de Mama Zara : pionnière du tourisme, mentore et défenseure des femmes en Tanzanie depuis 1986. Fondatrice de Zara Tanzania Adventures, Zara Tanzania Wild Camps et Zara Tanzania Charity.",
  ar: "زينب أنسل، المعروفة باسم ماما زارا: رائدة في السياحة ومرشدة وداعمة للمرأة في تنزانيا منذ عام 1986. مؤسِّسة Zara Tanzania Adventures وZara Tanzania Wild Camps وZara Tanzania Charity.",
  zh: "扎伊纳卜·安塞尔，人称 Mama Zara：自 1986 年起在坦桑尼亚深耕旅游业的先行者、导师与女性事业的倡导者。Zara Tanzania Adventures、Zara Tanzania Wild Camps 与 Zara Tanzania Charity 创始人。",
};

const BASE = SITE;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const seo = SEO[locale];
  const desc = SITE_DESC[locale];
  return {
    metadataBase: new URL(BASE),
    applicationName: "Zainab Ansell",
    title: { default: seo.siteTitle, template: `%s | ${seo.siteName}` },
    description: desc,
    keywords: seo.keywords,
    authors: [{ name: "Zainab Ansell", url: BASE }],
    creator: "Zainab Ansell",
    publisher: "Zainab Ansell",
    category: "Travel & Tourism",
    formatDetection: { telephone: false, email: false, address: false },
    robots: ROBOTS,
    alternates: { canonical: `/${locale}`, languages: Object.fromEntries(LOCALES.map((l) => [LANGS[l].tag, `/${l}`]).concat([["x-default", "/en"]])), types: { "application/rss+xml": "/feed.xml" } },
    icons: { icon: [{ url: "/icon", type: "image/png" }], apple: [{ url: "/apple-icon", sizes: "180x180", type: "image/png" }] },
    manifest: "/manifest.webmanifest",
    verification: { google: process.env.GOOGLE_SITE_VERIFICATION, other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined },
    openGraph: {
      type: "website", url: `/${locale}`, siteName: "Zainab Ansell", title: seo.siteTitle, description: seo.share,
      locale: LANGS[locale].og, alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => LANGS[l].og),
      images: [{ url: `/${locale}/og/page/home`, width: 1200, height: 630, alt: seo.siteTitle }],
    },
    twitter: { card: "summary_large_image", site: TWITTER, creator: TWITTER, title: seo.siteTitle, description: seo.share, images: [`/${locale}/og/page/home`] },
  };
}

export const viewport: Viewport = { themeColor: [{ media: "(prefers-color-scheme: light)", color: "#F7F9FC" }, { media: "(prefers-color-scheme: dark)", color: "#0F1C2E" }] };

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

async function Chrome({ children }: { children: React.ReactNode }) {
  const [s, locale] = await Promise.all([getSettings(), getLocale()]);
  const awards = await getAwards(locale);
  return (
    <>
      <JsonLd data={siteGraph(s, awards, locale)} />
      <Header name={s.name} nav={s.nav} />
      <main id="main">{children}</main>
      <Footer name={s.name} location={s.location} social={s.social} nav={s.nav} year={<Suspense fallback="2026"><Year /></Suspense>} />
    </>
  );
}

export default async function RootLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale} dir={LANGS[locale].dir} className={`${serif.variable} ${sans.variable} ${arabic.variable}`}>
      <body>
        <noscript><style>{".reveal{opacity:1!important;transform:none!important}"}</style></noscript>
        <Interactions />
        <Suspense fallback={null}><Chrome>{children}</Chrome></Suspense>
      </body>
    </html>
  );
}
