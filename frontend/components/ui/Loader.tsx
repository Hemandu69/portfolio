"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { EASE } from "@/lib/motion";

const loaderJokes = [
  "Negotiating with the CSS.",
  "Politely asking JavaScript to work.",
  "Bribing the server.",
  "Making things look intentional.",
  "Loading questionable decisions.",
  "Teaching the website how to behave.",
  "Checking if production is still alive.",
  "Compiling unnecessary confidence.",
  "Applying unnecessary attention to detail.",
  "Removing bugs that definitely weren't there five minutes ago.",
  "Checking the tabs. There are too many.",
  "Preparing an unnecessarily dramatic portfolio.",
  "Convincing the pixels to cooperate.",
  "Making sure nothing catches fire.",
  "Almost done pretending this was easy.",
  "Loading... because apparently that's still a thing.",
  "Asking the internet to remain stable.",
  "Giving the server a motivational speech.",
  "Making this look more intentional than it was.",
  "Checking whether this was actually a good idea.",
];

export default function Loader({ onDone }: { onDone?: () => void }) {
  const [count, setCount] = useState(0);
  const [jokeIdx, setJokeIdx] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    // Pick ONE random joke safely on client mount
    const chosenJoke = Math.floor(Math.random() * loaderJokes.length);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      const id = setTimeout(() => {
        setDone(true);
        onDone?.();
      }, 0);
      return () => clearTimeout(id);
    }

    const start = performance.now();
    const duration = 1100;
    let raf: number;

    let exitTimer: ReturnType<typeof setTimeout>;
    function tick(now: number) {
      setJokeIdx(chosenJoke);
      const p = Math.min(1, (now - start) / duration);
      setCount(Math.floor(p * 100));

      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        exitTimer = setTimeout(() => {
          setDone(true);
          onDone?.();
        }, 200);
      }
    }
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); clearTimeout(exitTimer); };
  }, [onDone]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          // The panel lifts; the type inside leaves first (below), so the exit
          // reads as a staged curtain call rather than one sliding rectangle.
          exit={{ y: "-100%" }}
          transition={{ duration: 0.8, ease: EASE.inOut }}
          className="fixed inset-0 z-[1000] flex flex-col items-center justify-center overflow-hidden bg-black px-6 text-center select-none"
        >
          {/* Faint lavender pool behind the type so the panel isn't flat black. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[60vh] w-[60vh] -translate-x-1/2 -translate-y-1/2 rounded-full bg-lavender/[0.06] blur-[120px]"
          />

          <motion.div
            exit={{ y: -44, opacity: 0 }}
            transition={{ duration: 0.34, ease: EASE.out }}
            className="relative flex flex-col items-center"
          >
            {/* Masked wordmark — same reveal grammar as the rest of the page. */}
            <span
              className="inline-block overflow-hidden align-bottom"
              style={{ paddingBottom: "0.18em", marginBottom: "-0.18em" }}
            >
              <motion.span
                initial={{ y: "110%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.9, ease: EASE.out }}
                className="inline-block font-display text-2xl italic text-paper md:text-3xl"
              >
                Hemandu
              </motion.span>
            </span>

            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.25 }}
              className="mt-4 max-w-md font-mono text-xs italic tracking-wide text-mute md:text-sm"
            >
              {loaderJokes[jokeIdx]}
            </motion.p>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.4 }}
              className="mt-6 flex flex-col items-center gap-2.5"
            >
              {/* The rule is the progress bar — scaleX only, so it stays on the
                  compositor while the rAF counter ticks. */}
              <span className="relative block h-px w-40 bg-line">
                <span
                  className="absolute inset-0 origin-left bg-paper/70"
                  style={{ transform: `scaleX(${count / 100})` }}
                />
              </span>
              <span
                className="font-mono text-[10px] uppercase tracking-[0.3em] text-mute-dim"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {String(count).padStart(2, "0")} — 100
              </span>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
