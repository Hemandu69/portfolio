"use client";

import { motion } from "framer-motion";
import { person, jokes } from "@/data/portfolio";
import EasterEggTrigger from "@/components/easter-eggs/EasterEggTrigger";
import Magnetic from "@/components/motion/Magnetic";
import LineDraw from "@/components/motion/LineDraw";
import WonkHeading from "@/components/motion/WonkHeading";
import ScrollStats from "@/components/humor/ScrollStats";
import { DUR, EASE } from "@/lib/motion";

const socials = [
  { label: "GitHub", href: person.github, cursor: "VIEW", external: true },
  { label: "LinkedIn", href: person.linkedin, cursor: "VIEW", external: true },
  { label: "Email", href: `mailto:${person.email}`, cursor: "SAY HI", external: false },
];

export default function Footer() {
  return (
    <footer className="relative border-t border-line bg-black px-6 py-14 sm:px-10 md:px-16">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 md:flex-row md:items-end md:justify-between">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: DUR.base, ease: EASE.out }}
        >
          {/* The only large display word on the page that isn't a masked
              reveal, so it's where the Fraunces axes get to do their thing. */}
          <WonkHeading
            as="span"
            opszRange={[72, 144]}
            softRange={[0, 60]}
            wonkAt={0.5}
            className="block font-display text-4xl italic text-paper md:text-5xl"
          >
            {person.first}
          </WonkHeading>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-mute-dim">
            Full Stack · AI / ML · {person.location}
          </p>
        </motion.div>

        <div className="flex gap-6 font-mono text-xs uppercase tracking-[0.15em] text-mute">
          {socials.map((s) => (
            <Magnetic key={s.label} strength={0.4}>
              <a
                href={s.href}
                data-cursor={s.cursor}
                {...(s.external ? { target: "_blank", rel: "noreferrer" } : {})}
                className="hover:text-paper"
              >
                {s.label}
              </a>
            </Magnetic>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-12 max-w-6xl">
        <LineDraw />
      </div>

      <div className="mx-auto mt-6 flex max-w-6xl flex-col gap-3 text-mute-dim md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-0.5">
          <span
            title="okay, you found this one"
            className="font-mono text-[13px] italic leading-relaxed text-mute-dim md:text-[14px]"
          >
            <EasterEggTrigger id="egg-footer-copy">{jokes.footer}</EasterEggTrigger>
          </span>
          {jokes.footerSub && (
            <span className="font-mono text-[12px] italic leading-relaxed text-mute-dim/70 md:text-[13px]">
              {jokes.footerSub}
            </span>
          )}
          {/* The scroll-distance stat. Absurd unit, delivered flat. */}
          <ScrollStats />
        </div>
        <span className="font-mono text-[10px]">
          <EasterEggTrigger id="egg-footer-copyright">
            © {person.year} {person.name}
          </EasterEggTrigger>
        </span>
      </div>
    </footer>
  );
}
