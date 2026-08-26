"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

type ScrollCounterProps = {
  value: number;
  className?: string;
  suffix?: string;
  duration?: number;
  pad?: number;
};

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

/** Counts up once, when it first enters view. Commits whole integers only. */
export default function ScrollCounter({
  value,
  className,
  suffix = "",
  duration = 1.4,
  pad = 0,
}: ScrollCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView || reduce) return;

    let raf = 0;
    let start: number | null = null;
    let last = -1;

    const tick = (now: number) => {
      if (start === null) start = now;
      const p = Math.min(1, (now - start) / (duration * 1000));
      const next = Math.round(easeOutCubic(p) * value);
      // Only touch state when the rendered integer actually changes.
      if (next !== last) {
        last = next;
        setDisplay(next);
      }
      if (p < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce, value, duration]);

  // Derived, not synced: reduced motion just renders the final number. Doing
  // this with a setState-in-effect would flash a 0 on the first paint.
  const shown = reduce ? value : display;

  return (
    <span ref={ref} className={className} style={{ fontVariantNumeric: "tabular-nums" }}>
      {pad ? String(shown).padStart(pad, "0") : shown}
      {suffix}
    </span>
  );
}
