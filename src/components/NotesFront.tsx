import Image from "next/image";
import Link from "@/components/L";
import { category, fmt, getPosts, tidyTitle, type Post } from "@/lib/blog";
import JsonLd from "@/components/JsonLd";
import { storyListNode } from "@/lib/seo";
import { getT } from "@/i18n/server";
import { catLabel, translate } from "@/i18n/dict";
import type { Locale } from "@/i18n/config";

export const PER_PAGE = 12;
export const pageHref = (n: number) => (n <= 1 ? "/notes" : `/notes/page/${n}`);
export const pageCount = (total: number) => Math.max(1, Math.ceil(total / PER_PAGE));

// Stories without a photo simply run as text, like a newspaper.
const Thumb = ({ p, sizes, priority }: { p: Post; sizes: string; priority?: boolean }) =>
  p.image ? <div className="ph ny-img"><Image src={p.image} alt="" fill sizes={sizes} priority={priority} style={{ objectFit: "cover", objectPosition: "50% 0%" }} /></div> : null;

function Meta({ p, locale }: { p: Post; locale: Locale }) {
  return <div className="ny-meta"><span className="ny-k">{catLabel(locale, category(p.title))}</span><time dateTime={p.date}>{fmt(p.date, locale)}</time></div>;
}

function Pager({ page, pages, locale }: { page: number; pages: number; locale: Locale }) {
  const t = (k: "newer" | "older" | "pagination" | "page", v?: Record<string, number>) => translate(locale, k, v);
  if (pages < 2) return null;
  return (
    <div className="ny-pager" role="navigation" aria-label={t("pagination")}>
      {page > 1 ? <Link href={pageHref(page - 1)} rel="prev" className="ny-step">{t("newer")}</Link> : <span className="ny-step off">{t("newer")}</span>}
      <ol>
        {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
          <li key={n}>{n === page ? <span aria-current="page">{n}</span> : <Link href={pageHref(n)} aria-label={t("page", { n })}>{n}</Link>}</li>
        ))}
      </ol>
      {page < pages ? <Link href={pageHref(page + 1)} rel="next" className="ny-step">{t("older")}</Link> : <span className="ny-step off">{t("older")}</span>}
    </div>
  );
}

// Front page of the Notes section, newspaper style. Page 1 leads with a feature; later pages are a plain grid.
export default async function NotesFront({ page = 1, title, dek }: { page?: number; title?: string; dek?: string }) {
  const [all, { t, locale }] = await Promise.all([getPosts(), getT()]);
  title ??= t("notesTitle");
  const pages = pageCount(all.length);
  const slice = all.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  if (all.length === 0) {
    return (
      <section><div className="w ny">
        <div className="ny-head"><h1>{title}</h1></div>
        <p className="empty">{t("storiesFail")} <a className="link" href="https://zainabansell.blogspot.com" target="_blank" rel="noopener noreferrer">{t("herBlog")}</a>.</p>
      </div></section>
    );
  }

  const lead = page === 1 ? slice[0] : undefined;
  const side = page === 1 ? slice.slice(1, 4) : [];
  const grid = page === 1 ? slice.slice(4) : slice;

  return (
    <section className="ny-sec">
      <JsonLd data={storyListNode(slice, page, locale)} />
      <div className="w ny">
        <div className="ny-head">
          <div>
            <h1>{title}</h1>
            {dek && <p className="ny-dek">{dek}</p>}
            {locale !== "en" && <p className="ny-note">{t("englishOnly")}</p>}
          </div>
          <div className="ny-count">{t("stories", { n: all.length })}<br />{t("pageOf", { a: page, b: pages })}</div>
        </div>

        {lead && (
          <div className="ny-lead">
            <article className="ny-l1">
              <Link href={`/notes/${lead.slug}`}>
                <Meta p={lead} locale={locale} />
                <h2>{tidyTitle(lead.title)}</h2>
                <p className="ny-p">{lead.excerpt}</p>
                <span className="ny-more">{t("readTheStory")}</span>
              </Link>
            </article>
            {lead.image && <Link href={`/notes/${lead.slug}`} className="ny-l2" tabIndex={-1} aria-hidden="true"><Thumb p={lead} sizes="(max-width:900px) 100vw, 45vw" priority /></Link>}
            {side.length > 0 && (
              <aside className="ny-l3" aria-label={t("moreStories")}>
                {side.map((p) => (
                  <article key={p.slug}>
                    <Link href={`/notes/${p.slug}`}><Meta p={p} locale={locale} /><h3>{tidyTitle(p.title)}</h3></Link>
                  </article>
                ))}
              </aside>
            )}
          </div>
        )}

        <div className="ny-grid">
          {grid.map((p) => (
            <article key={p.slug}>
              <Link href={`/notes/${p.slug}`}>
                <Thumb p={p} sizes="(max-width:600px) 100vw, (max-width:1000px) 50vw, 25vw" />
                <Meta p={p} locale={locale} />
                <h3>{tidyTitle(p.title)}</h3>
                <p className="ny-p">{p.excerpt}</p>
              </Link>
            </article>
          ))}
        </div>

        <Pager page={page} pages={pages} locale={locale} />
      </div>
    </section>
  );
}
