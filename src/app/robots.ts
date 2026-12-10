import type { MetadataRoute } from "next";
import { SITE } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const base = SITE;
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/keystatic", "/api"] }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
