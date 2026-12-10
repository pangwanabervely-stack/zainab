import { locale as rootLocale } from "next/root-params";
import { DEFAULT_LOCALE, isLocale, type Locale } from "./config";
import { translate, type Key } from "./dict";

// Current locale from the [locale] root segment, usable from any server component without prop drilling.
export async function getLocale(): Promise<Locale> {
  const l = await rootLocale();
  return isLocale(l) ? l : DEFAULT_LOCALE;
}

export async function getT() {
  const locale = await getLocale();
  return { locale, t: (key: Key, vars?: Record<string, string | number>) => translate(locale, key, vars) };
}
