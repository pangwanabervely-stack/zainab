import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { getPage } from "@/lib/content";
import { category, fmt, getPost, tidyTitle } from "@/lib/blog";
import { PORTRAIT, SITE } from "@/lib/seo";
import { SEO } from "@/i18n/seo";
import { isLocale, type Locale } from "@/i18n/config";

// Share cards (1200x630), generated from site content only, so just real pages and stories get one.
// The image font covers Latin letters only, so Arabic and Chinese cards carry the English text.
let portraitCache: string | undefined;
async function portrait() {
  if (!portraitCache) {
    const buf = await readFile(path.join(/*turbopackIgnore: true*/ process.cwd(), "public", PORTRAIT));
    portraitCache = `data:image/jpeg;base64,${buf.toString("base64")}`;
  }
  return portraitCache;
}

const FLAG = ["#1EB53A", "#FCD116", "#111111", "#FCD116", "#00A3DD"];

export async function GET(_req: Request, ctx: RouteContext<"/[locale]/og/[kind]/[slug]">) {
  const { locale: raw, kind, slug } = await ctx.params;
  if (!isLocale(raw)) return new Response("Not found", { status: 404 });
  const text: Locale = raw === "ar" || raw === "zh" ? "en" : raw;

  let eyebrow = "Zainab Ansell · Mama Zara";
  let title = "Zainab Ansell";
  let sub: string = SEO[text].share;

  if (kind === "story") {
    const p = await getPost(slug);
    if (!p) return new Response("Not found", { status: 404 });
    eyebrow = `News & Stories · ${category(p.title)} · ${fmt(p.date, "en")}`;
    title = tidyTitle(p.title);
    sub = new URL(SITE).host;
  } else if (kind === "page") {
    const p = await getPage(slug, text);
    if (!p) return new Response("Not found", { status: 404 });
    if (slug !== "home") {
      title = (SEO[text].titles[slug] ?? p.title).split(/[|｜]/)[0].trim();
      sub = p.description.length > 120 ? p.description.slice(0, 117).replace(/\s+\S*$/, "").replace(/[.,;:\s]+$/, "") + "…" : p.description;
    }
  } else {
    return new Response("Not found", { status: 404 });
  }

  const img = await portrait();
  const size = title.length > 60 ? 50 : title.length > 36 ? 62 : title.length > 22 ? 78 : 96;
  const res = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "linear-gradient(135deg,#0f1f3a,#1d3a63)", color: "#fff" }}>
        <div style={{ display: "flex", flex: 1 }}>
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, padding: "60px 52px 40px 72px" }}>
            <div style={{ display: "flex", fontSize: 24, letterSpacing: 4, textTransform: "uppercase", color: "#a9c9e4" }}>{eyebrow}</div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: size, fontWeight: 700, lineHeight: 1.06, letterSpacing: -2 }}>{title}</div>
              <div style={{ display: "flex", fontSize: 28, marginTop: 24, color: "#c9d8ea", lineHeight: 1.35 }}>{sub}</div>
            </div>
            <div style={{ display: "flex", fontSize: 22, color: "#8fb8d6" }}>{new URL(SITE).host}</div>
          </div>
          <div style={{ display: "flex", width: 430, height: 560 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img} alt="" width={430} height={560} style={{ objectFit: "cover", objectPosition: "50% 18%", width: 430, height: 560 }} />
          </div>
        </div>
        <div style={{ display: "flex", height: 70, width: "100%" }}>
          {FLAG.map((c, i) => (
            <div key={i} style={{ display: "flex", flex: i === 2 ? 3 : i % 2 ? 0.5 : 2, background: c }} />
          ))}
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
  res.headers.set("Cache-Control", "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800");
  return res;
}
