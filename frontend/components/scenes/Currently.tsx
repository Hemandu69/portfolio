"use client";

import { motion } from "framer-motion";
import { currently, currentlyAside, sectionAsides } from "@/data/portfolio";
import EasterEggTrigger from "@/components/easter-eggs/EasterEggTrigger";
import RevealText from "@/components/motion/RevealText";
import LineDraw from "@/components/motion/LineDraw";
import { DUR, EASE, STAGGER } from "@/lib/motion";

export default function Currently() {
  return (
    <section
      id="currently"
      className="relative bg-graphite px-6 py-28 sm:px-10 md:px-16 md:py-36"
    >
      <div className="mx-auto max-w-4xl">
        <div className="mb-14 flex flex-col gap-3 md:mb-20 md:flex-row md:items-baseline md:justify-between">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.8, ease: EASE.out }}
            className="font-mono text-xs uppercase tracking-[0.3em] text-mute-dim"
          >
            <EasterEggTrigger id="egg-currently-heading">
              Currently
            </EasterEggTrigger>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.8, delay: 0.15, ease: EASE.out }}
            className="font-mono text-[11px] leading-relaxed text-mute-dim md:text-right"
          >
            {currentlyAside}
          </motion.p>
        </div>

        <div className="grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2">
          {currently.map((c, i) => {
            // Diagonal stagger across the 2×2 grid: the cells arrive along the
            // diagonal rather than in reading order, which reads as composed.
            const diagonal = Math.floor(i / 2) + (i % 2);
            return (
              <motion.div
                key={c.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{
                  duration: 0.7,
                  delay: diagonal * STAGGER.loose,
                  ease: EASE.out,
                }}
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-lavender-dim">
                  {c.label}
                </span>
                <RevealText
                  as="p"
                  by="word"
                  delay={diagonal * STAGGER.loose}
                  amount={0.5}
                  duration={DUR.base}
                  pad={0.2}
                  className="mt-2 block font-display text-2xl italic text-paper md:text-3xl"
                >
                  {c.value}
                </RevealText>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-16 flex flex-col gap-4">
          <LineDraw />
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.9, delay: 0.2, ease: EASE.out }}
            className="font-mono text-[11px] leading-relaxed text-mute-dim"
          >
            {sectionAsides.currently}
          </motion.p>
        </div>
      </div>
    </section>
  );
}
