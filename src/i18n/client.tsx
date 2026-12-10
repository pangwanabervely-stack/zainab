"use client";
import { useParams } from "next/navigation";
import { DEFAULT_LOCALE, isLocale, type Locale } from "./config";
import { translate, type Key } from "./dict";

export function useLocale(): Locale {
  const p = useParams<{ locale?: string }>();
  return isLocale(p?.locale) ? p.locale : DEFAULT_LOCALE;
}

export function useT() {
  const locale = useLocale();
  return { locale, t: (key: Key, vars?: Record<string, string | number>) => translate(locale, key, vars) };
}
