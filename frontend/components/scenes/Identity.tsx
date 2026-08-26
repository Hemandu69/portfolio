"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { jokes, overthinkerVariations } from "@/data/portfolio";
import EasterEggTrigger from "@/components/easter-eggs/EasterEggTrigger";
import RevealText from "@/components/motion/RevealText";
import Parallax from "@/components/motion/Parallax";
import { DUR, EASE, STAGGER } from "@/lib/motion";

const supportLines = [
  "Full-stack developer.",
  "AI/ML student.",
  "MERN, Next.js, TypeScript — held together with REST APIs.",
];

export default function Identity() {
  const [idx, setIdx] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const interval = setInterval(() => {
      setIdx((prev) => (prev + 1) % overthinkerVariations.length);
    }, 3500);

    return () => clearInterval(interval);
  }, []);

  return (
    <section id="about" className="relative bg-black px-6 py-32 sm:px-10 md:px-16 md:py-44">
      <div className="mx-auto max-w-4xl">
        {/* The statement uncovers word by word from behind a mask rather than
            fading in — it's the first thing after the hero, so it sets the tone. */}
        <p className="font-display text-[9vw] font-light italic leading-[1.05] text-paper sm:text-[6vw] md:text-[4.2vw]">
          <EasterEggTrigger id="egg-identity-heading">
            <RevealText by="word" amount={0.3} duration={DUR.slow} pad={0.2}>
              {jokes.about}
            </RevealText>
          </EasterEggTrigger>
        </p>

        <Parallax speed={-0.12} distance={80}>
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.5 }}
            variants={{
              hidden: {},
              show: { transition: { staggerChildren: STAGGER.base, delayChildren: 0.1 } },
            }}
            className="mt-10 flex flex-col gap-1 font-mono text-sm text-mute md:mt-14 md:text-base"
          >
            {supportLines.map((line) => (
              <motion.p
                key={line}
                variants={{
                  hidden: { opacity: 0, y: 16 },
                  show: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: DUR.base, ease: EASE.out },
                  },
                }}
              >
                {line}
              </motion.p>
            ))}

            <motion.div
              variants={{
                hidden: { opacity: 0, y: 16 },
                show: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: DUR.base, ease: EASE.out },
                },
              }}
              className="min-h-[1.5rem] flex items-center"
            >
              <AnimatePresence mode="wait">
                <motion.p
                  key={idx}
                  initial={shouldReduceMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                  transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.45 }}
                  className="text-lavender"
                >
                  {overthinkerVariations[idx]}
                </motion.p>
              </AnimatePresence>
            </motion.div>
          </motion.div>
        </Parallax>
      </div>
    </section>
  );
}
