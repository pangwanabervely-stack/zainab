"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { COOKIE, LANGS, LOCALES, stripLocale, withLocale, type Locale } from "@/i18n/config";
import { useT } from "@/i18n/client";

function saveLocale(l: Locale) {
  document.cookie = `${COOKIE}=${l};path=/;max-age=31536000;samesite=lax`;
}

// Language menu. The choice is saved in a cookie so the next visit opens in the same language.
export default function LangSwitch() {
  const { locale, t } = useT();
  const path = usePathname();
  const qs = useSearchParams().toString();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); };
  }, []);

  const go = (l: Locale) => {
    saveLocale(l);
    setOpen(false);
    router.push(withLocale(l, stripLocale(path) || "/") + (qs ? `?${qs}` : ""));
  };

  return (
    <div className="lang" ref={box}>
      <button type="button" className="lang-btn" aria-haspopup="listbox" aria-expanded={open} aria-label={`${t("language")}: ${LANGS[locale].name}`} onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
        <span>{LANGS[locale].short}</span>
      </button>
      {open && (
        <ul className="lang-menu" role="listbox" aria-label={t("language")}>
          {LOCALES.map((l) => (
            <li key={l} role="option" aria-selected={l === locale}>
              <button type="button" lang={l} dir={LANGS[l].dir} className={l === locale ? "on" : undefined} onClick={() => go(l)}>
                {LANGS[l].name}{l === locale && <i aria-hidden="true">✓</i>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
