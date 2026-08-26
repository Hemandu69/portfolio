"use client";

import { motion, useScroll, useSpring, useTransform, useReducedMotion } from "framer-motion";

/**
 * Two soft glows that travel as you scroll, so the page has a light source
 * instead of a flat backdrop.
 *
 * The section backgrounds in this site are opaque (bg-black / bg-graphite), so a
 * backdrop placed *behind* content would be invisible. This sits above content as
 * a pointer-events-none screen-blended overlay at very low alpha — visible as
 * atmosphere, nowhere near strong enough to hurt text contrast.
 */
export default function AmbientBackdrop() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();

  const p = useSpring(scrollYProgress, {
    stiffness: 60,
    damping: 30,
    mass: 0.8,
  });

  const lavY = useTransform(p, [0, 1], ["-10%", "70%"]);
  const lavX = useTransform(p, [0, 0.5, 1], ["65%", "25%", "70%"]);
  const rustY = useTransform(p, [0, 1], ["90%", "5%"]);
  const rustX = useTransform(p, [0, 0.5, 1], ["15%", "75%", "20%"]);
  const strength = useTransform(p, [0, 0.12, 0.85, 1], [0.35, 1, 1, 0.4]);

  if (reduce) return null;

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[40] overflow-hidden"
      style={{ mixBlendMode: "screen", opacity: strength }}
    >
      <motion.div
        className="absolute h-[55vw] w-[55vw] rounded-full"
        style={{
          top: lavY,
          left: lavX,
          x: "-50%",
          y: "-50%",
          background:
            "radial-gradient(circle, rgba(169,156,194,0.16), transparent 68%)",
          filter: "blur(40px)",
        }}
      />
      <motion.div
        className="absolute h-[42vw] w-[42vw] rounded-full"
        style={{
          top: rustY,
          left: rustX,
          x: "-50%",
          y: "-50%",
          background:
            "radial-gradient(circle, rgba(189,138,92,0.11), transparent 68%)",
          filter: "blur(40px)",
        }}
      />
    </motion.div>
  );
}
