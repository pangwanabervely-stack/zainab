/* eslint-disable @typescript-eslint/no-explicit-any -- block data is validated and coerced by sanitizeBlocks before it is stored */
import Image from "next/image";
import Link from "@/components/L";
import type { ReactNode } from "react";
import type { Block } from "./types";
import Reveal from "@/components/Reveal";
import Copy from "@/components/Copy";
import CountUp from "@/components/CountUp";
import FullImage from "@/components/FullImage";
import NotesFront from "@/components/NotesFront";
import ContactForm from "@/components/ContactForm";
import { cleanHtml } from "./sanitize";
import { getAwards, getMoments, getSettings } from "@/lib/content";
import { category, fallbackImage, fmt, getPosts, localHref, postFor, tidyTitle, type Post } from "@/lib/blog";
import { getT } from "@/i18n/server";
import { catLabel } from "@/i18n/dict";
import { withLocale, type Locale } from "@/i18n/config";

// Internal links inside translated HTML ("/profile") keep the visitor in their language.
const localizeHtml = (html: string, locale: Locale) => html.replace(/href="(\/[^"]*)"/g, (_m, h) => `href="${withLocale(locale, h)}"`);

const isInternal = (h: string) => h.startsWith("/") && !h.startsWith("//");

// "Source →" link: stays on this site when the post is already on the Notes page.
async function Src({ href, dark }: { href: string; dark?: boolean }) {
  const [h, { t }] = await Promise.all([localHref(href), getT()]);
  const cls = dark ? "src dark" : "src";
  return isInternal(h) ? <Link className={cls} href={h}>{t("readStory")}</Link> : <a className={cls} href={h} target="_blank" rel="noopener noreferrer">{t("source")}</a>;
}

function A({ href, className, children, ...rest }: { href: string; className?: string; children: ReactNode } & Record<string, unknown>) {
  return isInternal(href) ? (
    <Link href={href} className={className} {...rest}>{children}</Link>
  ) : (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>
  );
}

function Pic({ src, sizes, alt = "", priority, imagePosition }: { src?: string | null; sizes: string; alt?: string; priority?: boolean; imagePosition?: string }) {
  if (!src) return null;
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} style={{ objectFit: "cover", objectPosition: imagePosition || "50% 0%" }} />;
}

function Head({ kicker, title, href, cta, h1 }: { kicker?: string; title?: string; href?: string; cta?: string; h1?: boolean }) {
  if (!kicker && !title) return null;
  const H = h1 ? "h1" : "h2";
  return (
    <Reveal className="sh">
      <div>
        {kicker && <div className="kicker">{kicker}</div>}
        {title && <H className={h1 ? "h1s" : undefined}>{title}</H>}
      </div>
      {href && cta && <A className="link" href={href}>{cta}</A>}
    </Reveal>
  );
}

const Sec = ({ alt, children }: { alt?: boolean; children: ReactNode }) => (
  <section className={alt ? "alt" : undefined}><div className="w">{children}</div></section>
);

// ---------- individual blocks ----------
// *word* in a headline renders in italic.
function Rich({ text }: { text: string }) {
  return <>{text.split(/(\*[^*]+\*)/).filter(Boolean).map((t, i) => (t.startsWith("*") ? <em key={i}>{t.slice(1, -1)}</em> : <span key={i}>{t}</span>))}</>;
}

async function Hero({ d }: { d: any }) {
  const own: string | undefined = d.image || undefined;
  const [posts, awards, s, { t }] = await Promise.all([own ? Promise.resolve([]) : getPosts(), getAwards(), getSettings(), getT()]);
  const src = own ?? posts.find((p) => p.image)?.image;
  const top = awards[0];
  const topHref = top ? (top.source ? await localHref(top.source) : "/recognition") : "/recognition";
  const [first, ...rest] = (s.name || "Zainab Ansell").split(" ");
  const arrow = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  return (
    <section className="bh">
      <div className="w">
        <div className="bh-mast">
          <h1 aria-label={s.name}>{first} <em>{rest.join(" ")}</em></h1>
          {d.eyebrow && <div className="bh-tag"><span className="bh-dot" aria-hidden="true" />{d.eyebrow}</div>}
        </div>
        <div className="bento">
          <div className="b-tile b-photo">
            {src && <Image src={src} alt={t("knownAs", { name: s.name, alias: s.alias })} fill priority sizes="(max-width:560px) calc(100vw - 40px), (max-width:900px) 60vw, 520px" style={{ objectFit: "cover", objectPosition: "50% 0%" }} />}
            <span className="b-chip">{s.alias} · {s.location}</span>
          </div>
          <div className="b-tile b-head">
            <h2><Rich text={String(d.title)} /></h2>
            {d.text && <p>{d.text}</p>}
            <div className="b-cta">
              {d.primaryLabel && d.primaryHref && <A className="pill solid" href={d.primaryHref}>{d.primaryLabel}</A>}
              {d.secondaryLabel && d.secondaryHref && <A className="pill line" href={d.secondaryHref}>{d.secondaryLabel}</A>}
            </div>
          </div>
          <div className="b-tile b-social">
            <div className="b-k">{t("followAlong")}</div>
            <ul>{s.social.slice(0, 5).map((x) => (<li key={x.label}><a href={x.href} target="_blank" rel="noopener noreferrer">{x.label}{arrow}</a></li>))}</ul>
          </div>
          {top && (
            <A className="b-tile b-honour" href={topHref}>
              <svg className="b-seal" viewBox="0 0 120 120" aria-hidden="true">
                <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeWidth=".8" />
                <circle cx="60" cy="60" r="46" fill="none" stroke="currentColor" strokeWidth=".8" strokeDasharray="2 4" />
                <path d="M60 22l6.2 18.4L85 35l-9.2 17.3L94 60l-18.2 7.7L85 85l-18.8-5.4L60 98l-6.2-18.4L35 85l9.2-17.3L26 60l18.2-7.7L35 35l18.8 5.4z" fill="currentColor" opacity=".55" />
                <circle cx="60" cy="60" r="9" fill="none" stroke="currentColor" strokeWidth="1.2" />
              </svg>
              <div className="b-k">{t("latestHonour")} · {top.year}</div>
              <h3>{top.title}</h3>
              <span className="b-by">{top.by}</span>
              {top.place && <span className="b-place"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /><circle cx="12" cy="9.5" r="2.4" fill="currentColor" /></svg>{top.place}</span>}
              {top.note && <p className="b-note">{top.note}</p>}
              <div className="b-foot">
                <b>{awards.length >= 20 ? awards.length : "20+"}</b><span>{t("honoursEach")}</span>
              </div>
              <i className="b-go">{arrow}</i>
            </A>
          )}
          <div className="b-tile b-stat"><b style={{ fontSize: "clamp(3rem,5.2vw,4.6rem)" }}>{d.statValue || "1,500+"}</b><span>{t("employees")}</span></div>
        </div>
      </div>
    </section>
  );
}

const Stats = ({ d }: { d: any }) => (
  <div className="strip">
    <div className="w stats" style={{ gridTemplateColumns: `repeat(${Math.min(Math.max(d.items.length, 1), 4)},1fr)` }}>
      {d.items.map((s: any, i: number) => (<div key={i}><b>{s.value}</b><span>{s.label}</span></div>))}
    </div>
  </div>
);

async function RichText({ d }: { d: any }) {
  const { locale } = await getT();
  return <section><div className={`w prose ${d.width === "wide" ? "wide" : ""}`} dangerouslySetInnerHTML={{ __html: localizeHtml(cleanHtml(d.html), locale) }} /></section>;
}

const ratios: Record<string, string> = { wide: "16 / 9", classic: "3 / 2", square: "1 / 1", tall: "3 / 4" };

function ImageBlock({ d }: { d: any }) {
  const m: string | undefined = d.image || undefined;
  if (!m) return null;
  return (
    <section><figure className="w imgblock">
      <div className="ph" style={{ aspectRatio: ratios[d.ratio] ?? ratios.wide, ["--c1" as string]: "var(--navy)", ["--c2" as string]: "var(--royal)" }}><Pic src={m} alt={d.caption} sizes="(max-width:1180px) 100vw, 1180px" /></div>
      {d.caption && <figcaption>{d.caption}</figcaption>}
    </figure></section>
  );
}

function Gallery({ d }: { d: any }) {
  const items = (d.images as (string | null)[]).filter((x): x is string => !!x);
  if (!items.length) return null;
  return (
    <section><div className="w">
      <div className="gallery">{items.map((m, i) => (<div key={m} className="ph" style={{ aspectRatio: "4 / 3" }}><Pic src={m} alt={(d.alts as string[] | undefined)?.[i] ?? d.caption ?? "Zainab Ansell photo"} sizes="(max-width:700px) 50vw, 33vw" /></div>))}</div>
      {d.caption && <p className="cap">{d.caption}</p>}
    </div></section>
  );
}

const Quote = ({ d }: { d: any }) => (
  <section className={`quote ${d.tone === "dark" ? "dark" : ""}`}>
    <Reveal className="w"><blockquote>“{d.text}”</blockquote>{d.by && <cite>{d.by}</cite>}</Reveal>
  </section>
);

const QuoteGrid = ({ d }: { d: any }) => (
  <Sec alt>
    <Head kicker={d.kicker} title={d.title} />
    <div className="voice">{d.items.map((v: any, i: number) => (<Reveal key={i} className="vq"><p>“{v.text}”</p><span>{v.context}</span></Reveal>))}</div>
  </Sec>
);

async function Cards({ d }: { d: any }) {
  const [first, ...rest] = d.items as any[];
  if (!first) return null;
  const ph = (it: any, extra = "") => (
    <div className={`ph ${extra}`} style={{ aspectRatio: extra ? "auto" : "3 / 2", ["--c1" as string]: "var(--navy)", ["--c2" as string]: "var(--royal)" }}>
      <Pic src={it.image} alt="" sizes="(max-width:860px) 100vw, 50vw" imagePosition={it.imagePosition} />
    </div>
  );
  return (
    <Sec>
      <Head kicker={d.kicker} title={d.title} href={d.linkHref} cta={d.linkLabel} />
      <Reveal className="feature">
        {ph(first, "fp")}
        <div className="t">
          {first.kicker && <span className="kicker">{first.kicker}</span>}
          <h3>{first.title}</h3>
          <p>{first.body}</p>
          {first.source && <Src href={first.source} />}
        </div>
      </Reveal>
      {rest.length > 0 && (
        <div className="cards">
          {rest.map((c, i) => (
            <Reveal key={i} className="card">
              {ph(c)}
              {c.kicker && <span className="kicker">{c.kicker}</span>}
              <h3>{c.title}</h3>
              <p>{c.body}</p>
              {c.source && <Src href={c.source} dark />}
            </Reveal>
          ))}
        </div>
      )}
    </Sec>
  );
}

async function Topics({ d }: { d: any }) {
  const posts = await getPosts();
  const used = new Set<string>();
  const tiles = (d.items as any[]).map((t) => {
    let img: string | undefined = t.image || undefined;
    if (!img) {
      const kw = String(t.keyword ?? "").toLowerCase();
      const p = posts.find((x) => x.image && !used.has(x.url) && (kw ? x.title.toLowerCase().includes(kw) : true));
      if (p) { used.add(p.url); img = p.image; }
    }
    return { ...t, img };
  });
  return (
    <Sec alt>
      {d.title && <div className="sec-h"><h2>{d.title}</h2></div>}
      <div className="tiles">
        {tiles.map((t, i) => (
          <A key={i} href={t.href || "#"} className="tile">
            {t.img && <Image src={t.img} alt="" fill sizes="(max-width:760px) 50vw, 25vw" style={{ objectFit: "cover" }} />}
            <div className="tile-shade" />
            <div className="tile-in"><b>{t.label}</b><span>{t.sub}</span></div>
          </A>
        ))}
      </div>
    </Sec>
  );
}

async function Awards({ d }: { d: any }) {
  const all = await getAwards();
  const base = d.limit > 0 ? all.slice(0, d.limit) : all;
  const list = await Promise.all(base.map(async (a) => ({ ...a, img: (await postFor(a.source))?.image })));
  return (
    <Sec>
      <Head kicker={d.kicker} title={d.title} href={d.linkHref} cta={d.linkLabel} />
      <ol className="awards">
        {list.map((a) => (
          <Reveal as="li" key={a.id} className={`award${a.img ? " has-img" : ""}`}>
            <div className="yr">{a.year}</div>
            <div><h3>{a.title}</h3><div className="by">{a.by}{a.place ? ` · ${a.place}` : ""}</div>{a.note && <p>{a.note}</p>}{a.source && <Src href={a.source} dark />}</div>
            {a.img && <div className="award-img"><FullImage src={a.img} sizes="(max-width:860px) 100vw, 260px" /></div>}
          </Reveal>
        ))}
      </ol>
    </Sec>
  );
}

async function Timeline({ d }: { d: any }) {
  const moments = await getMoments();
  const seen = new Set<string>();
  const list = await Promise.all(moments.map(async (m) => {
    const img = (await postFor(m.source))?.image;
    if (!img || seen.has(img)) return { ...m, img: undefined };
    seen.add(img);
    return { ...m, img };
  }));
  return (
    <Sec alt>
      <Head kicker={d.kicker} title={d.title} />
      <ol className="tl">
        {list.map((m) => (
          <Reveal as="li" key={m.id} className={`tli${m.img ? " has-img" : ""}`}>
            <div className="when">{m.when}</div>
            <div><h3>{m.title}</h3><p>{m.body}</p>{m.source && <Src href={m.source} dark />}</div>
            {m.img && <div className="tli-img"><FullImage src={m.img} sizes="(max-width:860px) 100vw, 260px" /></div>}
          </Reveal>
        ))}
      </ol>
    </Sec>
  );
}

function StoryThumb({ p, sizes }: { p: Post; sizes: string }) {
  return (
    <div className="ph" style={{ aspectRatio: "inherit", ["--c1" as string]: "var(--navy)", ["--c2" as string]: "var(--royal)" }}>
      <Image src={p.image ?? fallbackImage(p.title)} alt="" fill sizes={sizes} style={{ objectFit: "cover", objectPosition: "50% 0%" }} />
    </div>
  );
}

async function LatestStories({ d }: { d: any }) {
  const [{ t, locale }, all] = await Promise.all([getT(), getPosts()]);
  const list = all.slice(d.skip ?? 0, (d.skip ?? 0) + Math.max(d.count ?? 4, 2));
  if (list.length < 2) return null;
  const [big, ...side] = list;
  return (
    <section><div className="w">
      <div className="sec-h"><h2>{d.title}</h2><Link href="/notes">{t("allStories")}</Link></div>
      <div className="latest">
        <Link className="lbig" href={`/notes/${big.slug}`}>
          <div className="lbig-img"><StoryThumb p={big} sizes="(max-width:860px) 100vw, 60vw" /></div>
          <span className="lab">{catLabel(locale, category(big.title))} · {fmt(big.date, locale)}</span>
          <h3>{tidyTitle(big.title)}</h3>
          <p>{big.excerpt}</p>
        </Link>
        <div className="lside">
          {side.map((p) => (
            <Link key={p.slug} className="lrow" href={`/notes/${p.slug}`}>
              <div className="lrow-img"><StoryThumb p={p} sizes="200px" /></div>
              <div><span className="lab">{catLabel(locale, category(p.title))}</span><h3>{tidyTitle(p.title)}</h3><span className="date">{fmt(p.date, locale)}</span></div>
            </Link>
          ))}
        </div>
      </div>
    </div></section>
  );
}

const List = ({ d, alt }: { d: any; alt: boolean }) => (
  <Sec alt={alt}>
    <Head kicker={d.kicker} title={d.title} />
    <ul className="roles">{(d.items as string[]).filter(Boolean).map((r) => (<li key={r}>{r}</li>))}</ul>
  </Sec>
);

function youtubeId(u: string) {
  const m = u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m?.[1];
}

function Video({ d }: { d: any }) {
  const id = youtubeId(d.url ?? "");
  if (!id) return null;
  return (
    <section><figure className="w imgblock">
      <div className="video"><iframe src={`https://www.youtube-nocookie.com/embed/${id}`} title={d.caption || "Video"} loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen /></div>
      {d.caption && <figcaption>{d.caption}</figcaption>}
    </figure></section>
  );
}

const Cta = ({ d }: { d: any }) => (
  <section className="alt"><div className="w ctaband">
    <div>{d.kicker && <div className="kicker">{d.kicker}</div>}<h2>{d.title}</h2></div>
    <div className="cta">
      {d.buttonLabel && d.buttonHref && <A className="btn" href={d.buttonHref}>{d.buttonLabel}</A>}
      {d.secondaryLabel && d.secondaryHref && <A className="btn o" href={d.secondaryHref}>{d.secondaryLabel}</A>}
    </div>
  </div></section>
);

async function PressKit({ d }: { d: any }) {
  const [s, { t }] = await Promise.all([getSettings(), getT()]);
  return (
    <section>
      <div className="w kit">
        <div>{d.kicker && <div className="kicker">{d.kicker}</div>}<h2 className="h2k">{d.title}</h2></div>
        <div>
          <h3>{t("shortBio")}</h3>
          <p>{s.bioShort}</p>
          <Copy text={s.bioShort} label={t("copyBio")} done={t("copied")} />
          {s.bioFacts.length > 0 && (<><h3 style={{ marginTop: 36 }}>{t("keyFacts")}</h3><ul className="facts">{s.bioFacts.map((f) => <li key={f}>{f}</li>)}</ul></>)}
<h3 style={{ marginTop: 36 }}>{t("readMore")}</h3><p className="links">
            <Link className="link" href="/profile">{t("fullProfile")}</Link>
            <Link className="link" href="/story">{t("storyTimeline")}</Link>
            <Link className="link" href="/recognition">{t("honoursRoles")}</Link>
          </p>
        </div>
      </div>
    </section>
  );
}

async function Contact({ d, h1 }: { d: any; h1: boolean }) {
  const [s, { t }] = await Promise.all([getSettings(), getT()]);
  const H = h1 ? "h1" : "h2";
  return (
    <section className="contact">
      <div className="w cgrid">
        <div>
          {d.kicker && <div className="kicker">{d.kicker}</div>}
          <H className="h1c">{d.title}</H>
          {d.intro && <p className="intro">{d.intro}</p>}
          <p className="direct">
            {s.email && <a className="link" href={`mailto:${s.email}`}>{s.email}</a>}{" "}
            {s.phone && <a className="link" href={s.phoneHref}>{s.phone}</a>}{" "}
            {s.phone && <a className="wa" href={`https://wa.me/${String(s.phoneHref).replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">{t("whatsapp")}</a>}
          </p>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}

// ---------- profile blocks ----------
function Showcase({ d }: { d: any }) {
  const align = ["left", "right", "center"].includes(d.align) ? d.align : "left";
  return (
    <section className={`showcase ${align}`}>
      <div className="show-img"><Pic src={d.image} alt={d.title} sizes="100vw" /></div>
      <div className="show-shade" />
      <div className="w show-in">
        <Reveal className="show-card">
          {d.eyebrow && <div className="lab">{d.eyebrow}</div>}
          <h2>{d.title}</h2>
          {d.text && <p>{d.text}</p>}
        </Reveal>
      </div>
    </section>
  );
}

async function Split({ d, h1 }: { d: any; h1: boolean }) {
  const { locale } = await getT();
  const H = h1 ? "h1" : "h2";
  return (
    <section>
      <div className={`w split ${d.side === "right" ? "right" : ""}`}>
        {d.image && (
          <Reveal className="split-fig">
            <div className="frame"><div className="ph" style={{ aspectRatio: "4 / 5" }}><Pic src={d.image} alt={d.caption || d.title} sizes="(max-width:860px) 100vw, 40vw" /></div></div>
            {d.caption && <figcaption>{d.caption}</figcaption>}
          </Reveal>
        )}
        <Reveal className="split-tx">
          {d.kicker && <div className="kicker">{d.kicker}</div>}
          {d.title && <H className="h2s">{d.title}</H>}
          <div className="prose-in" dangerouslySetInnerHTML={{ __html: localizeHtml(cleanHtml(d.html), locale) }} />
        </Reveal>
      </div>
    </section>
  );
}

async function Pillars({ d }: { d: any }) {
  const { t } = await getT();
  return (
    <Sec alt>
      <Head kicker={d.kicker} title={d.title} />
      {d.intro && <p className="lede">{d.intro}</p>}
      <div className="pillars">
        {(d.items as any[]).map((it, i) => (
          <Reveal key={i} className="pillar">
            <div className="pillar-img"><div className="ph" style={{ aspectRatio: "4 / 3" }}><Pic src={it.image} alt="" sizes="(max-width:900px) 100vw, 33vw" imagePosition={it.imagePosition} /></div><span className="pillar-n">{String(i + 1).padStart(2, "0")}</span></div>
            <div className="pillar-in">
              {it.kicker && <span className="kicker">{it.kicker}</span>}
              <h3>{it.title}</h3>
              <p>{it.body}</p>
              {it.points?.length > 0 && <ul>{(it.points as string[]).filter(Boolean).map((x) => <li key={x}>{x}</li>)}</ul>}
              {it.href && <a className="link" href={it.href} target="_blank" rel="noopener noreferrer">{t("visitSite")}</a>}
            </div>
          </Reveal>
        ))}
      </div>
      {d.loop && <p className="loop"><span aria-hidden="true">↻</span> {d.loop}</p>}
    </Sec>
  );
}

function Counters({ d }: { d: any }) {
  return (
    <section className="counters dark-band">
      <div className="w">
        <Head kicker={d.kicker} title={d.title} />
        {(d.groups as any[]).map((g, gi) => (
          <div key={gi} className="cgroup">
            {g.title && <h3 className="cg-t">{g.title}</h3>}
            <div className="cnums">
              {(g.items as any[]).map((it, i) => (
                <Reveal key={i} className="cnum"><b><CountUp value={it.value} /></b><span>{it.label}</span></Reveal>
              ))}
            </div>
          </div>
        ))}
        {d.note && <p className="cnote">{d.note}</p>}
      </div>
    </section>
  );
}

function Milestones({ d }: { d: any }) {
  return (
    <section className="ms-sec dark-band">
      {d.image && <div className="ms-bg"><Pic src={d.image} sizes="100vw" /></div>}
      <div className="w">
        <Head kicker={d.kicker} title={d.title} />
        <ol className="ms">
          {(d.items as any[]).map((m, i) => (
            <Reveal as="li" key={i} className={`ms-i ${i % 2 ? "r" : "l"}`}><span className="ms-y">{m.year}</span><span className="ms-t">{m.title}</span></Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Accordion({ d }: { d: any }) {
  return (
    <Sec>
      <Head kicker={d.kicker} title={d.title} />
      {d.intro && <p className="lede">{d.intro}</p>}
      <div className="acc">
        {(d.items as any[]).map((it, i) => (
          <Reveal key={i}>
            <details>
              <summary><span className="acc-n">{String(i + 1).padStart(2, "0")}</span><span className="acc-t">{it.title}</span><i aria-hidden="true" /></summary>
              <p>{it.text}</p>
            </details>
          </Reveal>
        ))}
      </div>
    </Sec>
  );
}

// ---------- the renderer ----------
export async function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        const d = b.data as any;
        switch (b.type) {
          case "hero": return <Hero key={b.id} d={d} />;
          case "stats": return <Stats key={b.id} d={d} />;
          case "heading": return <section key={b.id}><div className="w"><Head kicker={d.kicker} title={d.title} href={d.linkHref} cta={d.linkLabel} h1={i === 0} /></div></section>;
          case "richText": return <RichText key={b.id} d={d} />;
          case "image": return <ImageBlock key={b.id} d={d} />;
          case "gallery": return <Gallery key={b.id} d={d} />;
          case "quote": return <Quote key={b.id} d={d} />;
          case "quoteGrid": return <QuoteGrid key={b.id} d={d} />;
          case "cards": return <Cards key={b.id} d={d} />;
          case "topics": return <Topics key={b.id} d={d} />;
          case "awards": return <Awards key={b.id} d={d} />;
          case "timeline": return <Timeline key={b.id} d={d} />;
          case "latestStories": return <LatestStories key={b.id} d={d} />;
          case "storyGrid": return <NotesFront key={b.id} page={1} title={d.kicker || undefined} dek={d.title} />;
          case "list": return <List key={b.id} d={d} alt={i > 0} />;
          case "video": return <Video key={b.id} d={d} />;
          case "cta": return <Cta key={b.id} d={d} />;
          case "contactForm": return <Contact key={b.id} d={d} h1={i === 0} />;
          case "pressKit": return <PressKit key={b.id} d={d} />;
          case "showcase": return <Showcase key={b.id} d={d} />;
          case "split": return <Split key={b.id} d={d} h1={i === 0} />;
          case "pillars": return <Pillars key={b.id} d={d} />;
          case "counters": return <Counters key={b.id} d={d} />;
          case "milestones": return <Milestones key={b.id} d={d} />;
          case "accordion": return <Accordion key={b.id} d={d} />;
          case "divider": return <div key={b.id} className={d.style === "line" ? "w divline" : "divspace"} />;
          default: return null;
        }
      })}
    </>
  );
}
