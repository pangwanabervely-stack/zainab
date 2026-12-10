"use client";
import { useEffect, useState } from "react";
import { useT } from "@/i18n/client";

// Reading-progress bar plus tap-to-zoom for images inside the article body.
export function ReadProgress() {
  const { t } = useT();
  const [pct, setPct] = useState(0);
  const [zoom, setZoom] = useState<string | null>(null);
  useEffect(() => {
    const art = document.querySelector<HTMLElement>(".article");
    const onScroll = () => {
      if (!art) return;
      const r = art.getBoundingClientRect();
      const total = r.height - window.innerHeight * 0.6;
      setPct(Math.min(100, Math.max(0, (-r.top / Math.max(total, 1)) * 100)));
    };
    const onClick = (e: Event) => {
      const t = e.target as HTMLElement;
      if (t.tagName === "IMG" && art?.contains(t)) setZoom((t as HTMLImageElement).src);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setZoom(null); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("scroll", onScroll); document.removeEventListener("click", onClick); window.removeEventListener("keydown", onKey); };
  }, []);
  return (
    <>
      <div className="read-bar" aria-hidden="true"><i style={{ width: `${pct}%` }} /></div>
      {zoom && (
        <div className="zoom" role="dialog" aria-label={t("zoomAria")} onClick={() => setZoom(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={zoom} alt="" />
          <button aria-label={t("close")}>×</button>
        </div>
      )}
    </>
  );
}

export function Share({ title, path, base }: { title: string; path: string; base: string }) {
  const { t } = useT();
  const [copied, setCopied] = useState(false);
  const url = `${base}/en${path}`;
  const enc = encodeURIComponent;
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard blocked */ }
  };
  return (
    <div className="share" role="group" aria-label={t("shareAria")}>
      <span>{t("share")}</span>
      <button type="button" className="copy-link-btn" onClick={copy} aria-label={t("copyLink")}>{copied ? t("linkCopied") : t("copyLink")}</button>
      <a href={`https://wa.me/?text=${enc(`${title} ${url}`)}`} target="_blank" rel="noopener noreferrer">{t("whatsapp")}</a>
      <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`} target="_blank" rel="noopener noreferrer">LinkedIn</a>
      <a href={`https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`} target="_blank" rel="noopener noreferrer">Facebook</a>
    </div>
  );
}
