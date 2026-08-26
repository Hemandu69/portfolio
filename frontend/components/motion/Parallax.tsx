"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useSpring, useTransform, useReducedMotion } from "framer-motion";
import type { MotionProps } from "framer-motion";

const TAGS = {
  div: motion.div,
  span: motion.span,
  p: motion.p,
  li: motion.li,
  section: motion.section,
} as const;

/**
 * Indexing TAGS with a union key gives React an *intersection* of every element's
 * ref type, which nothing can satisfy. This is the shape we actually use.
 */
type MotionTag = React.ComponentType<
  MotionProps & {
    ref?: React.Ref<HTMLElement>;
    className?: string;
  }
>;

type ParallaxProps = {
  children: ReactNode;
  /** positive = drifts up slower than scroll (sits further back). negative = leads. */
  speed?: number;
  className?: string;
  as?: keyof typeof TAGS;
  spring?: boolean;
  /** travel in px at speed 1 */
  distance?: number;
};

/**
 * Scroll-linked depth. Nest these at different speeds inside one section and the
 * layers separate — that separation is most of what reads as "expensive".
 */
export default function Parallax({
  children,
  speed = 0.25,
  className,
  as = "div",
  spring = true,
  distance = 140,
}: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const Tag = TAGS[as] as MotionTag;

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const raw = useTransform(
    scrollYProgress,
    [0, 1],
    [speed * distance, speed * -distance]
  );
  const smoothed = useSpring(raw, { stiffness: 140, damping: 30, mass: 0.4 });

  if (reduce) {
    return (
      <Tag ref={ref} className={className}>
        {children}
      </Tag>
    );
  }

  return (
    <Tag ref={ref} className={className} style={{ y: spring ? smoothed : raw }}>
      {children}
    </Tag>
  );
}
