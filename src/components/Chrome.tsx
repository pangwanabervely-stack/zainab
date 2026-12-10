"use client";
import Link from "@/components/L";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import LangSwitch from "@/components/LangSwitch";
import { stripLocale } from "@/i18n/config";
import { useT } from "@/i18n/client";

type Link2 = { label: string; href: string };

export function Header({ name, nav }: { name: string; nav: Link2[] }) {
  const path = stripLocale(usePathname()) || "/";
  const { t } = useT();
  const [open, setOpen] = useState(false);
  return (
    <header>
      <a className="skip" href="#main">{t("skip")}</a>
      <div className="w nv-wrap">
        <div className="nv">
          <Link className="nv-logo" href="/" aria-label={t("homeAria", { name })}>{name.split(" ").map((w) => w[0]).join("").slice(0, 2)}</Link>
          <nav id="nav" aria-label="Main" className={`nv-links ${open ? "open" : ""}`} onClick={() => setOpen(false)}>
            {nav.map((n) => (
              <Link key={n.href} href={n.href} aria-current={(n.href === "/" ? path === "/" : path.startsWith(n.href)) ? "page" : undefined}>{n.label}</Link>
            ))}
          </nav>
          <Suspense fallback={null}><LangSwitch /></Suspense>
          <Link className="nv-cta" href="/contact">{t("getInTouch")}</Link>
          <button className="burger nv-burger" aria-label={t("menu")} aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>
            <i /><i />
          </button>
        </div>
      </div>
    </header>
  );
}

export function Footer({ year, name, location, social, nav = [] }: { year: ReactYear; name: string; location: string; social: Link2[]; nav?: Link2[] }) {
  const { t } = useT();
  return (
    <footer>
      <div className="w foot">
        <div>
          <div className="serif flogo">{name}</div>
          <div>© {year} · {location}</div>
        </div>
        {nav.length > 0 && <div className="fnav" role="navigation" aria-label={t("footerNav")}>{nav.map((n) => <Link key={n.href} href={n.href}>{n.label}</Link>)}</div>}
        <div className="soc">
          {social.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>
          ))}
        </div>
      </div>
    </footer>
  );
}
type ReactYear = React.ReactNode;
