"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { jokes, sectionAsides } from "@/data/portfolio";
import EasterEggTrigger from "@/components/easter-eggs/EasterEggTrigger";
import RevealText from "@/components/motion/RevealText";
import Parallax from "@/components/motion/Parallax";
import LineDraw from "@/components/motion/LineDraw";
import { DUR, EASE } from "@/lib/motion";

export default function ProjectsIntro() {
  return (
    <section className="relative flex min-h-[60vh] flex-col items-start justify-center gap-4 bg-black px-6 sm:px-10 md:px-16">
      <div aria-hidden="true" className="duck-review">
        <Image unoptimized src="/debug-duck.svg" width={88} height={88} alt="" />
        <span>passed the duck test.</span>
      </div>
      {/* Two lines, revealed as lines — the statement lands as a statement. */}
      <RevealText
        as="h2"
        by="line"
        amount={0.4}
        duration={DUR.slow}
        pad={0.2}
        className="font-display text-[13vw] italic leading-[0.9] text-paper sm:text-[9vw] md:text-[6.5vw]"
      >
        {["Work I’m not", "embarrassed of."]}
      </RevealText>

      <Parallax speed={-0.18} distance={90} className="w-full">
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.8, delay: 0.35, ease: EASE.out }}
          className="font-mono text-[11px] italic text-mute-dim"
        >
          <EasterEggTrigger id="egg-projects-label">
            {jokes.projectsIntro}
          </EasterEggTrigger>
        </motion.p>
      </Parallax>

      <div className="mt-10 flex w-full max-w-3xl flex-col gap-4">
        <LineDraw />
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.9, delay: 0.5, ease: EASE.out }}
          className="font-mono text-[11px] leading-relaxed text-mute-dim"
        >
          {sectionAsides.work}
        </motion.p>
      </div>
    </section>
  );
}
