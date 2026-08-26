"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import useScrollTelemetry from "@/lib/useScrollTelemetry";
import { EASE } from "@/lib/motion";
import {
  bottomQuips,
  idleQuips,
  marginWhispers,
  rageQuips,
} from "@/data/commentary";

const VISIBLE_MS = 5200;

/**
 * A small reactive aside in the corner. It responds to how the page is being
 * scrolled rather than to where you are, which is what makes it feel alive
 * instead of decorative.
 *
 * Decorative and non-interactive by design: aria-hidden + pointer-events-none,
 * so it never lands in the tab order or gets read out mid-sentence.
 */
export default function ScrollCommentary() {
  const { depth, isIdle, rageCount, reachedBottom } = useScrollTelemetry();
  const [message, setMessage] = useState<string | null>(null);

  const shownWhispers = useRef(new Set<number>());
  const lastRage = useRef(0);
  const shownBottom = useRef(false);
  const idleShownAt = useRef(-1);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rotation = useRef(0);

  const show = (text: string) => {
    setMessage(text);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setMessage(null), VISIBLE_MS);
  };

  useEffect(
    () => () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    },
    []
  );

  // Priority: idle > rage > bottom > depth. Whichever is newest and unspent.
  useEffect(() => {
    if (isIdle) {
      if (idleShownAt.current !== rotation.current) {
        idleShownAt.current = rotation.current;
        show(idleQuips[rotation.current % idleQuips.length]);
        rotation.current += 1;
      }
      return;
    }

    if (rageCount > lastRage.current) {
      lastRage.current = rageCount;
      show(rageQuips[(rageCount - 1) % rageQuips.length]);
      return;
    }

    if (reachedBottom && !shownBottom.current) {
      shownBottom.current = true;
      show(bottomQuips[rotation.current % bottomQuips.length]);
      rotation.current += 1;
      return;
    }

    // Deepest threshold we've crossed that hasn't been used yet.
    for (let i = marginWhispers.length - 1; i >= 0; i -= 1) {
      if (depth >= marginWhispers[i].at && !shownWhispers.current.has(i)) {
        shownWhispers.current.add(i);
        show(marginWhispers[i].text);
        return;
      }
    }
  }, [depth, isIdle, rageCount, reachedBottom]);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed bottom-5 left-5 z-[47] hidden max-w-[15rem] sm:block md:bottom-7 md:left-7 md:max-w-[17rem]"
    >
      <AnimatePresence mode="wait">
        {message && (
          <motion.p
            key={message}
            initial={{ opacity: 0, y: 8, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -6, filter: "blur(3px)" }}
            transition={{ duration: 0.55, ease: EASE.out }}
            className="border-l border-lavender-dim pl-3 font-mono text-[10px] leading-relaxed tracking-wide text-mute md:text-[11px]"
          >
            {message}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
