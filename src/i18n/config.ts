export const LOCALES = ["en", "sw", "fr", "ar", "zh"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const COOKIE = "NEXT_LOCALE";

export const LANGS: Record<Locale, { name: string; short: string; dir: "ltr" | "rtl"; tag: string; og: string }> = {
  en: { name: "English", short: "EN", dir: "ltr", tag: "en-GB", og: "en_GB" },
  sw: { name: "Kiswahili", short: "SW", dir: "ltr", tag: "sw-TZ", og: "sw_KE" },
  fr: { name: "Français", short: "FR", dir: "ltr", tag: "fr-FR", og: "fr_FR" },
  ar: { name: "العربية", short: "ع", dir: "rtl", tag: "ar", og: "ar_AR" },
  zh: { name: "中文", short: "中", dir: "ltr", tag: "zh-CN", og: "zh_CN" },
};

export const isLocale = (v: unknown): v is Locale => typeof v === "string" && (LOCALES as readonly string[]).includes(v);

// Best supported locale for an Accept-Language header ("fr-CH,fr;q=0.9,en;q=0.8"); English when nothing matches.
export function fromAcceptLanguage(header: string | null | undefined): Locale {
  if (!header) return DEFAULT_LOCALE;
  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = Number(params.find((p) => p.trim().startsWith("q="))?.split("=")[1] ?? 1);
      return { primary: tag.trim().toLowerCase().split("-")[0], q: Number.isFinite(q) ? q : 0 };
    })
    .filter((x) => x.primary && x.q > 0)
    .sort((a, b) => b.q - a.q);
  for (const { primary } of ranked) if (isLocale(primary)) return primary;
  return DEFAULT_LOCALE;
}

// Prefix an internal path with a locale ("/profile" → "/sw/profile"). External, hash and already-prefixed links pass through.
export function withLocale(locale: Locale, href: string): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  if (/^\/(keystatic|api|_next|images)(\/|$)/.test(href)) return href;
  const [first] = href.slice(1).split(/[/?#]/);
  if (isLocale(first)) return href;
  return href === "/" ? `/${locale}` : `/${locale}${href}`;
}

export function stripLocale(path: string): string {
  const [, first, ...rest] = path.split("/");
  return isLocale(first) ? "/" + rest.join("/") : path;
}

// canonical + hreflang alternates for a path ("/profile"), for Next metadata.
export function alternatesFor(locale: Locale, path: string) {
  const p = path === "/" ? "" : path;
  return {
    canonical: `/${locale}${p}`,
    languages: { ...Object.fromEntries(LOCALES.map((l) => [LANGS[l].tag, `/${l}${p}`])), "x-default": `/${DEFAULT_LOCALE}${p}` },
  };
}
