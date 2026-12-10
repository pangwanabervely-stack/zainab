"use client";
import { useEffect } from "react";
import { haptic } from "@/lib/haptics";

const TAPPABLE = "a[href],button,summary,[role=button],.btn,.tile,.card,.pc,.lbig,.lrow,.pillar";
// Cursor-follow glow and 3D tilt were removed for a calmer, warmer feel; selectors below match nothing on purpose.
const GLOW = ".__off";
const MAGNET = ".btn,.copy,.burger";
const TILT = ".__off";

// One global, delegated layer: haptic taps, cursor-follow glow, magnetic buttons, gentle 3D tilt, scroll progress.
export default function Interactions() {
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;

    const onDown = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest(TAPPABLE);
      if (!el) return;
      haptic(el.matches("summary,.burger") ? "select" : "tap");
    };
    document.addEventListener("pointerdown", onDown, { passive: true });

    // Scroll progress (fallback for browsers without scroll-driven animations)
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const h = root.scrollHeight - innerHeight;
        root.style.setProperty("--progress", h > 0 ? String(scrollY / h) : "0");
        root.toggleAttribute("data-scrolled", scrollY > 8);
      });
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    let onMove: ((e: PointerEvent) => void) | null = null;
    let onLeave: ((e: PointerEvent) => void) | null = null;
    if (fine && !calm) {
      onMove = (e) => {
        const t = e.target as Element | null;
        const g = t?.closest<HTMLElement>(GLOW);
        if (g) {
          const r = g.getBoundingClientRect();
          g.style.setProperty("--mx", `${e.clientX - r.left}px`);
          g.style.setProperty("--my", `${e.clientY - r.top}px`);
        }
        const hero = t?.closest<HTMLElement>(".hero26");
        if (hero) {
          const r = hero.getBoundingClientRect();
          hero.style.setProperty("--px", String(((e.clientX - r.left) / r.width - 0.5) * 2));
          hero.style.setProperty("--py", String(((e.clientY - r.top) / r.height - 0.5) * 2));
        }
        const m = t?.closest<HTMLElement>(MAGNET);
        if (m) {
          const r = m.getBoundingClientRect();
          m.style.setProperty("--tx", `${((e.clientX - r.left) / r.width - 0.5) * 8}px`);
          m.style.setProperty("--ty", `${((e.clientY - r.top) / r.height - 0.5) * 6}px`);
        }
        const tl = t?.closest<HTMLElement>(TILT);
        if (tl) {
          const r = tl.getBoundingClientRect();
          tl.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 5}deg`);
          tl.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 6}deg`);
        }
      };
      onLeave = (e) => {
        const el = e.target as HTMLElement;
        if (!el.matches?.(`${MAGNET},${TILT}`)) return;
        for (const k of ["--tx", "--ty", "--rx", "--ry"]) el.style.removeProperty(k);
      };
      document.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerout", onLeave, { passive: true });
    }
    return () => {
      document.removeEventListener("pointerdown", onDown);
      removeEventListener("scroll", onScroll);
      if (onMove) document.removeEventListener("pointermove", onMove);
      if (onLeave) document.removeEventListener("pointerout", onLeave);
    };
  }, []);

  return <div className="progress" aria-hidden="true" />;
}
