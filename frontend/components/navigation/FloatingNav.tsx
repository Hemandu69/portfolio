"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "framer-motion";
import { Plus, X } from "lucide-react";
import { navLinks, person } from "@/data/portfolio";
import { lockScroll, unlockScroll } from "@/lib/scrollLock";
import Magnetic from "@/components/motion/Magnetic";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

export default function FloatingNav() {
  const { scrollY } = useScroll();
  const [shrink, setShrink] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeHref, setActiveHref] = useState<string | null>(null);
  const lastY = useRef(0);

  useMotionValueEvent(scrollY, "change", (v) => {
    setShrink(v > 80);

    // Get out of the way on a committed scroll down; come straight back on any
    // scroll up. The 8px threshold keeps it from flickering on small jitters.
    const delta = v - lastY.current;
    if (Math.abs(delta) > 8) {
      setHidden(delta > 0 && v > 260 && !open);
      lastY.current = v;
    }
  });

  useEffect(() => {
    if (!open) return;
    lockScroll();
    const desktop = window.matchMedia("(min-width: 640px)");
    const closeOnResize = () => { if (desktop.matches) setOpen(false); };
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    desktop.addEventListener("change", closeOnResize);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      desktop.removeEventListener("change", closeOnResize);
      window.removeEventListener("keydown", closeOnEscape);
      unlockScroll();
    };
  }, [open]);

  // Highlight whichever nav target you're currently inside.
  useEffect(() => {
    const entries = navLinks
      .map((l) => ({ href: l.href, el: document.getElementById(l.href.slice(1)) }))
      .filter((x): x is { href: string; el: HTMLElement } => Boolean(x.el));
    if (!entries.length) return;

    const visible = new Set<string>();
    const io = new IntersectionObserver(
      (records) => {
        for (const r of records) {
          const match = entries.find((e) => e.el === r.target);
          if (!match) continue;
          if (r.isIntersecting) visible.add(match.href);
          else visible.delete(match.href);
        }
        // Last in nav order wins, so deeper sections take precedence.
        const found = [...entries].reverse().find((e) => visible.has(e.href));
        setActiveHref(found?.href ?? null);
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );

    entries.forEach((e) => io.observe(e.el));
    return () => io.disconnect();
  }, []);

  return (
    <>
      <motion.nav
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.9, delay: 1.6, ease: EASE.out }}
        className="fixed left-1/2 top-5 z-50 -translate-x-1/2"
      >
        {/* Entrance lives on the nav; the hide-on-scroll transform lives here so
            it isn't stuck behind the 1.6s entrance delay. */}
        <motion.div
          animate={{ y: hidden ? -90 : 0, opacity: hidden ? 0 : 1 }}
          transition={{ duration: 0.45, ease: EASE.out }}
        >
          <motion.div
            animate={{
              paddingLeft: shrink ? 14 : 22,
              paddingRight: shrink ? 8 : 10,
              paddingTop: shrink ? 8 : 10,
              paddingBottom: shrink ? 8 : 10,
            }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="flex items-center gap-6 rounded-full border border-line-strong bg-black/60 backdrop-blur-md sm:gap-8"
          >
            <Magnetic strength={0.25}>
              <a
                href="#top"
                data-cursor="TOP"
                className="font-display text-[13px] italic tracking-wide text-paper"
              >
                {person.first}
              </a>
            </Magnetic>

            <div className="hidden items-center gap-6 sm:flex">
              {navLinks.map((l) => {
                const active = activeHref === l.href;
                return (
                  <Magnetic key={l.href} strength={0.3}>
                    <a
                      href={l.href}
                      data-cursor="VIEW"
                      aria-current={active ? "true" : undefined}
                      className={cn(
                        "relative font-mono text-[10px] uppercase tracking-[0.15em] transition-colors hover:text-paper",
                        active ? "text-paper" : "text-mute"
                      )}
                    >
                      {l.label}
                      {/* The active marker slides between links instead of blinking. */}
                      {active && (
                        <motion.span
                          layoutId="navActiveDot"
                          className="absolute -bottom-1.5 left-1/2 block h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-lavender"
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        />
                      )}
                    </a>
                  </Magnetic>
                );
              })}
            </div>

            <button
              aria-label="Open menu" aria-expanded={open}
              onClick={() => setOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-line-strong sm:hidden"
            >
              <Plus size={13} className="text-paper" />
            </button>
          </motion.div>
        </motion.div>
      </motion.nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -10 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed left-1/2 top-5 z-50 w-[86vw] max-w-xs -translate-x-1/2 rounded-3xl border border-line-strong bg-black/95 p-6 backdrop-blur-md sm:hidden"
          >
            <div className="mb-6 flex items-center justify-between">
              <span className="font-display text-sm italic text-paper">
                {person.first}
              </span>
              <button
                aria-label="Close menu"
                onClick={() => setOpen(false)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-line-strong"
              >
                <X size={13} className="text-paper" />
              </button>
            </div>
            <motion.div
              initial="hidden"
              animate="show"
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.06, delayChildren: 0.08 } },
              }}
              className="flex flex-col gap-4"
            >
              {navLinks.map((l) => (
                <motion.a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  variants={{
                    hidden: { opacity: 0, x: -12 },
                    show: {
                      opacity: 1,
                      x: 0,
                      transition: { duration: 0.4, ease: EASE.out },
                    },
                  }}
                  className="font-mono text-xs uppercase tracking-[0.15em] text-mute"
                >
                  {l.label}
                </motion.a>
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
