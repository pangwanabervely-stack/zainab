import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/L";
import FullImage from "@/components/FullImage";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { category, fmt, getPost, getPosts, leadSentence, readMinutes, tidyTitle } from "@/lib/blog";
import { getT } from "@/i18n/server";
import { catLabel } from "@/i18n/dict";
import JsonLd from "@/components/JsonLd";
import { articleNode, pageMetadata, shorten, SITE } from "@/lib/seo";
import { ReadProgress, Share } from "@/components/ArticleTools";

// Stories are English-only, so every article is prerendered once (English); the other languages build one
// and render the rest on first visit, instead of fetching each article from the blog five times at build time.
export async function generateStaticParams() {
  const posts = await getPosts();
  if (!posts.length) return [{ slug: "story" }];
  const { locale } = await getT();
  return (locale === "en" ? posts : posts.slice(0, 1)).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/notes/[slug]">): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  const { locale } = await getT();
  const title = tidyTitle(post.title);
  const description = leadSentence(post.html, title);
  // The story text is English, so every language points search engines at the one English address.
  return pageMetadata({
    locale, path: `/notes/${post.slug}`, canonical: `/en/notes/${post.slug}`, type: "article",
    title: `${shorten(title, 56)} | Zainab Ansell`, ogTitle: title, description,
    image: `/en/og/story/${post.slug}`, imageAlt: title,
    extra: { publishedTime: post.date, modifiedTime: post.updated || post.date, section: category(post.title), tags: ["Zainab Ansell", "Mama Zara", "Tanzania tourism"] },
  });
}

async function Article({ params }: { params: PageProps<"/[locale]/notes/[slug]">["params"] }) {
  const { slug } = await params;
  const [post, { t, locale }] = await Promise.all([getPost(slug), getT()]);
  if (!post) notFound();
  const all = await getPosts();
  const idx = all.findIndex((p) => p.slug === slug);
  const newer = idx > 0 ? all[idx - 1] : undefined;
  const older = idx >= 0 ? all[idx + 1] : undefined;
  const more = all.filter((p) => p.slug !== slug).slice(0, 3);
  const title = tidyTitle(post.title);
  return (
    <article>
      <ReadProgress />
      <JsonLd data={articleNode(post, title, locale)} />
      <div className="w art-head">
        <Link className="back" href="/notes">{t("backAll")}</Link>
        <span className="lab">{catLabel(locale, category(post.title))}</span>
        <h1>{title}</h1>
        {locale !== "en" && <p className="art-note">{t("englishOnly")}</p>}
        <div className="art-by"><span><b>Featured coverage</b><time dateTime={post.date}>{fmt(post.date, locale)} · {t("minRead", { n: readMinutes(post.html) })}</time></span></div>
      </div>
      {post.image && (
        <div className="w art-hero"><div className="ph" style={{ aspectRatio: "16 / 9", ["--c1" as string]: "var(--navy)", ["--c2" as string]: "var(--royal)" }}>
          <FullImage src={post.image} alt={title} priority sizes="(max-width:1180px) 100vw, 1180px" />
        </div></div>
      )}
      <div className="prose article" dangerouslySetInnerHTML={{ __html: post.html }} />
      <div className="art-foot">
        <Share title={title} path={`/notes/${post.slug}`} base={SITE} />
        {(newer || older) && (
          <div className="pn" role="navigation" aria-label={t("moreStories")}>
            {newer ? <Link href={`/notes/${newer.slug}`} rel="prev"><small>{t("newer")}</small><b>{tidyTitle(newer.title)}</b></Link> : <span />}
            {older ? <Link href={`/notes/${older.slug}`} rel="next" className="r"><small>{t("older")}</small><b>{tidyTitle(older.title)}</b></Link> : <span />}
          </div>
        )}
        <a className="link" href={post.url} target="_blank" rel="noopener noreferrer">{t("originally")}</a>
      </div>
      {more.length > 0 && (
        <section className="alt"><div className="w">
          <div className="sec-h"><h2>{t("moreStories")}</h2><Link href="/notes">{t("allStories")}</Link></div>
          <div className="cards">
            {more.map((p) => (
              <Link key={p.slug} href={`/notes/${p.slug}`} className="card pc">
                <div className="ph" style={{ aspectRatio: "3 / 2", ["--c1" as string]: "var(--navy)", ["--c2" as string]: "var(--royal)" }}>
                  {p.image && <Image src={p.image} alt="" fill sizes="(max-width:600px) 100vw, 33vw" style={{ objectFit: "cover", objectPosition: "50% 0%" }} />}
                </div>
                <span className="kicker">{fmt(p.date, locale)}</span>
                <h3>{tidyTitle(p.title)}</h3>
              </Link>
            ))}
          </div>
        </div></section>
      )}
    </article>
  );
}

export default function Page({ params }: PageProps<"/[locale]/notes/[slug]">) {
  return (
    <Suspense fallback={<div className="page-load" aria-busy="true" />}>
      <Article params={params} />
    </Suspense>
  );
}
