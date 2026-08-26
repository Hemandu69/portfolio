"use client";

import { AnimatePresence, motion } from "framer-motion";
import useScrollTelemetry from "@/lib/useScrollTelemetry";
import { describeDistance } from "@/data/commentary";
import { EASE } from "@/lib/motion";

/**
 * The scroll-distance stat, for the footer. Inline and quiet — it reads as a
 * colophon line, and the absurd unit is the whole joke.
 *
 * Renders nothing until there's a real number, so there's no server/client
 * mismatch and no "about 0 bananas" on first paint.
 */
export default function ScrollStats() {
  const { distancePx } = useScrollTelemetry({ distanceStep: 1200 });

  return (
    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-mute-dim">
      <AnimatePresence mode="wait" initial={false}>
        {distancePx > 600 && (
          <motion.span
            key={distancePx}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.4, ease: EASE.out }}
            className="inline-block"
          >
            You have scrolled {describeDistance(distancePx)}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
