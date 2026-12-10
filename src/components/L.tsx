"use client";
import Link from "next/link";
import type { ComponentProps } from "react";
import { withLocale } from "@/i18n/config";
import { useLocale } from "@/i18n/client";

// next/link that keeps the visitor in their language: "/profile" becomes "/sw/profile".
export default function L({ href, ...rest }: ComponentProps<typeof Link>) {
  const locale = useLocale();
  return <Link href={typeof href === "string" ? withLocale(locale, href) : href} {...rest} />;
}
