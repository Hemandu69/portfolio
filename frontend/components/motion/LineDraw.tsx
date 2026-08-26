"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

type LineDrawProps = {
  orientation?: "vertical" | "horizontal";
  className?: string;
  /** transform-origin, e.g. "top" | "left" | "center" */
  origin?: string;
};

/**
 * A rule that draws itself as you scroll past. Purely decorative structure —
 * the thing that makes a layout feel drafted rather than stacked.
 */
export default function LineDraw({
  orientation = "horizontal",
  className,
  origin,
}: LineDrawProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const vertical = orientation === "vertical";

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 90%", "end 45%"],
  });
  const scale = useSpring(useTransform(scrollYProgress, [0, 1], [0, 1]), {
    stiffness: 120,
    damping: 30,
    mass: 0.4,
  });

  const base = cn(
    "block bg-line-strong",
    vertical ? "w-px h-full" : "h-px w-full",
    className
  );

  if (reduce) return <span aria-hidden className={base} />;

  return (
    <motion.span
      ref={ref}
      aria-hidden
      className={base}
      style={{
        transformOrigin: origin ?? (vertical ? "top" : "left"),
        scaleY: vertical ? scale : 1,
        scaleX: vertical ? 1 : scale,
      }}
    />
  );
}
