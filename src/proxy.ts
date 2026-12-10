import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, DEFAULT_LOCALE, fromAcceptLanguage, isLocale } from "@/i18n/config";

// Pages without a language prefix go to /{locale}/…: the saved choice first, then the browser language, then English.
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const first = pathname.split("/")[1];
  if (isLocale(first)) return;
  const saved = req.cookies.get(COOKIE)?.value;
  const locale = isLocale(saved) ? saved : fromAcceptLanguage(req.headers.get("accept-language")) ?? DEFAULT_LOCALE;
  const url = req.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  const res = NextResponse.redirect(url);
  res.headers.set("Vary", "Accept-Language, Cookie");
  return res;
}

export const config = {
  // Skip the editor, API routes, Next internals, metadata images and any file with an extension (robots.txt, sitemap.xml…).
  matcher: ["/((?!keystatic|api|_next|images|icon|apple-icon|opengraph-image|twitter-image|.*\\..*).*)"],
};
