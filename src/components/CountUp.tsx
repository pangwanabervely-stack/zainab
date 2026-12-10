"use client";
import { useEffect, useRef, useState } from "react";

// "500,000+" → counts 0 → 500,000 once, when scrolled into view. Server HTML (and reduced-motion users) get the final value.
export default function CountUp({ value, className }: { value: string; className?: string }) {
  const m = value.match(/^(\D*)([\d,]+)(.*)$/);
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState<number | null>(null);
  const target = m ? Number(m[2].replace(/,/g, "")) : 0;

  useEffect(() => {
    const el = ref.current;
    if (!el || !m || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    setShown(0);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const dur = 1800;
      const tick = (t: number) => {
        const p = Math.min((t - t0) / dur, 1);
        setShown(Math.round(target * (1 - Math.pow(1 - p, 4))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  if (!m) return <span className={className}>{value}</span>;
  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">{m[1]}{(shown ?? target).toLocaleString("en-US")}{m[3]}</span>
    </span>
  );
}
