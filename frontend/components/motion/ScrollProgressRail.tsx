"use client";

import { useEffect, useState } from "react";
import { motion, useScroll, useSpring, useReducedMotion } from "framer-motion";
import { sectionMeta } from "@/data/portfolio";
import { cn } from "@/lib/utils";
import { EASE } from "@/lib/motion";

/**
 * Fixed vertical rail: overall scroll progress plus one tick per section, with
 * the current section named. Gives the page a table of contents you never have
 * to open. Desktop only — it would crowd a phone.
 */
export default function ScrollProgressRail() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const fill = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 40,
    mass: 0.3,
  });
  const [activeId, setActiveId] = useState<string>(sectionMeta[0].id);

  useEffect(() => {
    const targets = sectionMeta
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!targets.length) return;

    // Track which sections currently cross the viewport's vertical midline and
    // treat the last one in document order as active.
    const visible = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        for (let i = sectionMeta.length - 1; i >= 0; i -= 1) {
          if (visible.has(sectionMeta[i].id)) {
            setActiveId(sectionMeta[i].id);
            return;
          }
        }
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );

    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <motion.aside
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 1.9, duration: 0.9, ease: EASE.out }}
      className="pointer-events-none fixed right-6 top-1/2 z-[46] hidden -translate-y-1/2 lg:block xl:right-9"
      aria-hidden
    >
      <div className="flex items-center gap-4">
        <div className="flex flex-col items-end gap-3">
          {sectionMeta.map((section) => {
            const active = section.id === activeId;
            return (
              <a
                key={section.id}
                href={`#${section.id}`}
                tabIndex={-1}
                className="pointer-events-auto group flex items-center gap-2"
                data-cursor="hide"
              >
                <span
                  className={cn(
                    "font-mono text-[9px] uppercase tracking-[0.2em] transition-all duration-500",
                    active
                      ? "text-paper opacity-100"
                      : "text-mute-dim opacity-0 group-hover:opacity-70"
                  )}
                >
                  {section.label}
                </span>
                <span
                  className={cn(
                    "block h-px transition-all duration-500",
                    active
                      ? "w-6 bg-lavender"
                      : "w-2.5 bg-line-strong group-hover:w-4"
                  )}
                />
              </a>
            );
          })}
        </div>

        {/* continuous progress spine */}
        <div className="relative h-40 w-px overflow-hidden bg-line">
          <motion.span
            className="absolute inset-x-0 top-0 block w-px origin-top bg-paper/60"
            style={{ height: "100%", scaleY: reduce ? 1 : fill }}
          />
        </div>
      </div>
    </motion.aside>
  );
}
