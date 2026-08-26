"use client";

import { type ReactNode } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  useReducedMotion,
} from "framer-motion";

type VelocitySkewProps = {
  children: ReactNode;
  /** max skew in degrees */
  max?: number;
  className?: string;
};

/**
 * Leans into the scroll. Fast flicks skew the type slightly and it springs back
 * to flat the instant you stop — the page feels like it has mass.
 */
export default function VelocitySkew({
  children,
  max = 5,
  className,
}: VelocitySkewProps) {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smoothed = useSpring(velocity, {
    stiffness: 300,
    damping: 50,
    mass: 0.4,
  });
  const skewY = useTransform(smoothed, [-3000, 0, 3000], [max, 0, -max], {
    clamp: true,
  });

  if (reduce) return <div className={className}>{children}</div>;

  return (
    <motion.div className={className} style={{ skewY }}>
      {children}
    </motion.div>
  );
}
