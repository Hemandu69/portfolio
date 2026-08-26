"use client";

import { motion } from "framer-motion";
import { buildCategories, buildAsides, sectionAsides } from "@/data/portfolio";
import RevealText from "@/components/motion/RevealText";
import Parallax from "@/components/motion/Parallax";
import LineDraw from "@/components/motion/LineDraw";
import { DUR, EASE, STAGGER } from "@/lib/motion";

export default function WhatIBuild() {
  return (
    <section
      id="build"
      className="relative bg-graphite px-6 py-28 sm:px-10 md:px-16 md:py-40"
    >
      <div className="mx-auto max-w-5xl">
        <div className="mb-16 flex flex-col gap-4 md:mb-24 md:flex-row md:items-baseline md:justify-between">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.8, ease: EASE.out }}
            className="font-mono text-xs uppercase tracking-[0.3em] text-mute-dim"
          >
            Things I Build
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.8, delay: 0.15, ease: EASE.out }}
            className="max-w-xs font-mono text-[11px] leading-relaxed text-mute-dim md:text-right"
          >
            {sectionAsides.build}
          </motion.p>
        </div>

        <div className="flex flex-col">
          {buildCategories.map((cat, i) => (
            <div key={cat.index}>
              {i > 0 && <LineDraw />}

              <div className="flex flex-col gap-2 py-8 md:flex-row md:items-baseline md:gap-10 md:py-14">
                {/* The index sits on its own depth layer — it drifts slower than
                    the title, which is what separates the rows visually. */}
                <Parallax speed={0.3} distance={70} className="md:w-12">
                  <span className="font-mono text-xs text-lavender-dim">
                    {cat.index}
                  </span>
                </Parallax>

                <div className="md:w-[38%]">
                  <RevealText
                    as="h3"
                    by="word"
                    delay={0.05}
                    duration={DUR.base}
                    className="font-display text-[9vw] italic leading-none text-paper sm:text-[5vw] md:text-[3.4vw]"
                  >
                    {cat.title}
                  </RevealText>

                  <motion.p
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true, amount: 0.5 }}
                    transition={{ duration: 0.9, delay: 0.45, ease: EASE.out }}
                    className="mt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-mute-dim"
                  >
                    {buildAsides[cat.index]}
                  </motion.p>
                </div>

                <motion.div
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, amount: 0.4 }}
                  variants={{
                    hidden: {},
                    show: { transition: { staggerChildren: STAGGER.tight, delayChildren: 0.2 } },
                  }}
                  className="flex flex-1 flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-mute md:text-sm"
                >
                  {cat.lines.map((line) => (
                    <motion.span
                      key={line}
                      variants={{
                        hidden: { opacity: 0, y: 14 },
                        show: {
                          opacity: 1,
                          y: 0,
                          transition: { duration: DUR.fast, ease: EASE.out },
                        },
                      }}
                    >
                      {line}
                    </motion.span>
                  ))}
                </motion.div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
