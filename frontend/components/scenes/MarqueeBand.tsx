"use client";

import { marqueePhrases } from "@/data/portfolio";
import Marquee from "@/components/motion/Marquee";
import VelocitySkew from "@/components/motion/VelocitySkew";

/**
 * Horizontal breath between the project scenes and the stack index.
 *
 * The page is otherwise entirely vertical, so a band that moves sideways —
 * faster when you scroll, backwards when you scroll up — is what makes the
 * scroll itself feel like an input rather than a camera.
 *
 * Decorative by design: aria-hidden, no links, no focus targets. The phrases
 * repeat, which a screen reader would only find tedious.
 */
export default function MarqueeBand() {
  return (
    <section
      aria-hidden="true"
      className="relative select-none border-y border-line bg-graphite-2 py-8 sm:py-11"
    >
      <VelocitySkew max={4}>
        {/* mask-fade-x dissolves both ends so the loop has no visible seam. */}
        <Marquee baseSpeed={40} className="mask-fade-x">
          {marqueePhrases.map((phrase, i) => (
            <span key={i} className="flex shrink-0 items-center">
              <span className="font-display text-3xl italic text-paper/85 sm:text-4xl md:text-5xl">
                {phrase}
              </span>
              <span className="mx-6 block h-1.5 w-1.5 shrink-0 rounded-full bg-rust sm:mx-9" />
            </span>
          ))}
        </Marquee>
      </VelocitySkew>
    </section>
  );
}
