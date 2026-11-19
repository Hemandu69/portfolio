"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useScroll,
  useTransform,
  useMotionTemplate,
} from "framer-motion";
import { person, heroStatusLines } from "@/data/portfolio";
import RevealText from "@/components/motion/RevealText";
import useMediaQuery, { useFinePointer } from "@/lib/useMediaQuery";
import { DUR, EASE, STAGGER } from "@/lib/motion";

import EasterEggTrigger from "@/components/easter-eggs/EasterEggTrigger";

/** The loader curtain clears around here; the nav already waits 1.6s. */
const CURTAIN_CLEAR = 1.25;

export default function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const [statusIdx, setStatusIdx] = useState(0);
  const shouldReduceMotion = useReducedMotion();
  // Axis morphing is layout-affecting, so it's desktop-pointer only.
  const finePointer = useFinePointer();
  const wideEnough = useMediaQuery("(min-width: 768px)");
  const fineWide = finePointer && wideEnough;

  useEffect(() => {
    if (shouldReduceMotion) return;

    const interval = setInterval(() => {
      setStatusIdx((prev) => (prev + 1) % heroStatusLines.length);
    }, 2800);

    return () => clearInterval(interval);
  }, [shouldReduceMotion]);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const titleY = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const titleScale = useTransform(scrollYProgress, [0, 1], [1, 0.82]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.75, 1], [1, 1, 0]);

  // Fraunces reacts to the scroll: the wordmark softens and goes wonky as it
  // leaves. Tight ranges, single line, desktop only — enough to feel alive
  // without reflowing visibly.
  const opsz = useTransform(scrollYProgress, [0, 1], [124, 144]);
  const soft = useTransform(scrollYProgress, [0, 1], [0, 42]);
  const wonk = useTransform(scrollYProgress, (v) => (v > 0.4 ? 1 : 0));
  const titleAxes = useMotionTemplate`"opsz" ${opsz}, "SOFT" ${soft}, "WONK" ${wonk}`;

  const portraitY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const portraitScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const portraitOpacity = useTransform(scrollYProgress, [0, 0.8, 1], [1, 1, 0]);

  const metaOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);
  const metaY = useTransform(scrollYProgress, [0, 0.3], [0, -30]);

  // Three distinct rates below the title, so the block separates as you scroll
  // instead of sliding as one slab.
  const subtitleY = useTransform(scrollYProgress, [0, 1], [0, -96]);
  const pillsY = useTransform(scrollYProgress, [0, 0.6], [0, -54]);
  const statusY = useTransform(scrollYProgress, [0, 0.6], [0, -26]);

  const cueOpacity = useTransform(scrollYProgress, [0, 0.08], [1, 0]);

  return (
    <section id="top" ref={ref} className="relative min-h-[100dvh] md:h-[125vh]">
      <div className="relative flex min-h-[100dvh] w-full flex-col justify-between px-6 pt-24 pb-8 sm:px-10 md:sticky md:top-0 md:h-screen md:flex-row md:items-center md:overflow-hidden md:px-16 md:py-0">


        {/* Desktop portrait — asymmetrical, overlapping typography (hidden on mobile) */}
        <motion.div
          style={{ y: portraitY, scale: portraitScale, opacity: portraitOpacity }}
          className="hidden md:block md:absolute md:right-[5%] md:top-[9%] md:h-[82%] md:w-[36%] lg:right-[7%] lg:top-[9%] lg:h-[82%] lg:w-[33%]"
        >
          <motion.div
            initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            transition={{
              duration: 1.4,
              delay: CURTAIN_CLEAR + 0.15,
              ease: EASE.inOut,
            }}
            className="relative h-full w-full overflow-hidden rounded-[14px] border border-white/[0.08] [isolation:isolate]"
          >
            <Image
              src="/images/portrait.jpeg"
              alt="Hemandu Tapraniya"
              fill
              priority
              className="object-cover object-[60%_20%] grayscale-[30%] contrast-[1.05]"
              sizes="(min-width: 1024px) 33vw, 36vw"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          </motion.div>
        </motion.div>

        {/* Hero Typography & Content */}
        <div className="relative z-10 w-full md:max-w-[62%] lg:max-w-[58%]">
          <motion.div
            style={{ opacity: metaOpacity, y: metaY }}
            className="mb-3 font-mono text-[10px] uppercase tracking-[0.25em] text-mute sm:text-[11px] md:mb-6"
          >
            <motion.span
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: DUR.base, delay: CURTAIN_CLEAR, ease: EASE.out }}
              className="inline-block"
            >
              {person.name} · {person.location}
            </motion.span>
          </motion.div>

          {/* The wordmark uncovers letter by letter from behind a mask. */}
          <motion.h1
            style={
              fineWide && !shouldReduceMotion
                ? {
                    y: titleY,
                    scale: titleScale,
                    opacity: titleOpacity,
                    fontVariationSettings: titleAxes,
                  }
                : { y: titleY, scale: titleScale, opacity: titleOpacity }
            }
            className="origin-left font-display text-[13.5vw] font-light leading-[0.88] tracking-tight text-paper sm:text-[14vw] md:text-[13vw] lg:text-[11.5vw]"
          >
            <RevealText
              by="char"
              delay={CURTAIN_CLEAR}
              stagger={0.055}
              duration={1.1}
              pad={0.1}
            >
              HEMANDU
            </RevealText>
          </motion.h1>

          <motion.p
            style={{ y: subtitleY, opacity: titleOpacity }}
            className="mt-2.5 max-w-md font-display text-[6.5vw] italic leading-[0.95] text-mute sm:text-[5.5vw] md:mt-4 md:text-[4vw] lg:text-[3.2vw]"
          >
            <RevealText
              by="word"
              delay={CURTAIN_CLEAR + 0.45}
              duration={DUR.base}
              pad={0.22}
            >
              Full-stack developer.
            </RevealText>
          </motion.p>

          <motion.div
            style={{ opacity: metaOpacity, y: pillsY }}
            className="mt-5 md:mt-10"
          >
            <motion.div
              initial="hidden"
              animate="show"
              variants={{
                hidden: {},
                show: {
                  transition: {
                    staggerChildren: STAGGER.tight,
                    delayChildren: CURTAIN_CLEAR + 0.7,
                  },
                },
              }}
              className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-mute-dim sm:gap-x-5 sm:text-[10px]"
            >
              {["React + TypeScript", "Kotlin + Android", "AI / ML student"].map(
                (label, i) => (
                  <motion.span
                    key={label}
                    variants={{
                      hidden: { opacity: 0, y: 6 },
                      show: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: DUR.fast, ease: EASE.out },
                      },
                    }}
                    className="inline-flex items-center gap-x-3.5 sm:gap-x-5"
                  >
                    {i > 0 && (
                      <span className="h-1 w-1 rounded-full bg-line-strong" />
                    )}
                    {label}
                  </motion.span>
                )
              )}
            </motion.div>
          </motion.div>

          <motion.div
            style={{ opacity: metaOpacity, y: statusY }}
            className="mt-4 min-h-[2.5rem] max-w-md flex items-center md:mt-6"
          >
            <AnimatePresence mode="wait">
              <motion.p
                key={statusIdx}
                initial={shouldReduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.35 }}
                style={{ fontSize: "clamp(0.875rem, 1.15vw, 1.125rem)" }}
                className="font-mono italic leading-relaxed tracking-wide text-mute-dim"
              >
                <EasterEggTrigger id="egg-hero-status">
                  {heroStatusLines[statusIdx]}
                </EasterEggTrigger>
              </motion.p>
            </AnimatePresence>
          </motion.div>

          <a href="#work" data-cursor="VIEW" className="relative inline-flex min-h-11 items-center gap-4 rounded-full border border-lavender/60 bg-graphite px-5 font-mono text-xs text-paper hover:border-paper">Explore my projects <span aria-hidden="true">↘</span></a>

          {/* Mobile portrait — controlled aspect ratio beneath content (hidden on desktop) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative mt-7 aspect-[4/5] w-full max-w-[240px] xs:max-w-[260px] sm:max-w-[280px] overflow-hidden rounded-xl border border-line-strong/60 shadow-2xl md:hidden"
          >
            <Image
              src="/images/portrait.jpeg"
              alt="Hemandu Tapraniya"
              fill
              priority
              className="object-cover object-[60%_20%] grayscale-[30%] contrast-[1.05]"
              sizes="(max-width: 768px) 280px, 40vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          </motion.div>
        </div>

        {/* Scroll indicator — a travelling line that stops mattering once you move */}
        <motion.div
          style={{ opacity: cueOpacity }}
          className="mt-6 flex flex-col items-center gap-2 font-mono text-[9px] uppercase tracking-[0.3em] text-mute-dim md:absolute md:bottom-8 md:left-1/2 md:mt-0 md:-translate-x-1/2"
        >
          <span>scroll</span>
          <span className="relative hidden h-8 w-px overflow-hidden bg-line md:block">
            {!shouldReduceMotion && (
              <motion.span
                className="absolute inset-x-0 top-0 block h-3 bg-paper/70"
                animate={{ y: ["-100%", "320%"] }}
                transition={{
                  duration: 1.9,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: CURTAIN_CLEAR + 0.6,
                }}
              />
            )}
          </span>
        </motion.div>
      </div>
    </section>
  );
}
