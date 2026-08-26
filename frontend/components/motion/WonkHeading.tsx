"use client";

import { useRef, type ReactNode } from "react";
import {
  motion,
  useMotionTemplate,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import useMediaQuery, { useFinePointer } from "@/lib/useMediaQuery";

const TAGS = {
  h1: motion.h1,
  h2: motion.h2,
  h3: motion.h3,
  p: motion.p,
  span: motion.span,
} as const;

type WonkHeadingProps = {
  children: ReactNode;
  className?: string;
  as?: keyof typeof TAGS;
  /** Fraunces SOFT axis, 0–100 */
  softRange?: [number, number];
  /** Fraunces opsz axis, 9–144 */
  opszRange?: [number, number];
  /** progress point at which the WONK axis flips on */
  wonkAt?: number;
};

/**
 * Morphs the Fraunces variable axes as the heading travels through the viewport.
 * The letterforms themselves soften and get wonkier — almost nobody does this,
 * and it's the detail that makes the type feel commissioned rather than picked.
 *
 * font-variation-settings is layout-affecting, so this is deliberately reserved
 * for a couple of large single-line headings and switched off on touch devices.
 */
export default function WonkHeading({
  children,
  className,
  as = "h2",
  softRange = [0, 55],
  opszRange = [96, 144],
  wonkAt = 0.45,
}: WonkHeadingProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const reduce = useReducedMotion();
  // Axis morphing is layout-affecting, so it's desktop-pointer only.
  const finePointer = useFinePointer();
  const wideEnough = useMediaQuery("(min-width: 768px)");
  const morph = !reduce && finePointer && wideEnough;
  const Tag = TAGS[as];

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const opsz = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [opszRange[0], opszRange[1], opszRange[0]]
  );
  const soft = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [softRange[0], softRange[1], softRange[0]]
  );
  const wonk = useTransform(scrollYProgress, (v) => (v > wonkAt ? 1 : 0));

  const fontVariationSettings = useMotionTemplate`"opsz" ${opsz}, "SOFT" ${soft}, "WONK" ${wonk}`;

  // Single tree: the ref must stay attached even when morphing is off, or
  // useScroll's target is unmounted and motion throws on the flip.
  return (
    <Tag
      ref={ref}
      className={className}
      style={morph ? { fontVariationSettings } : undefined}
    >
      {children}
    </Tag>
  );
}
