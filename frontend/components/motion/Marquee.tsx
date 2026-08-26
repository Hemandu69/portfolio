"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  useReducedMotion,
} from "framer-motion";
import { cn } from "@/lib/utils";

type MarqueeProps = {
  children: ReactNode;
  /** px per second at rest */
  baseSpeed?: number;
  className?: string;
  reverse?: boolean;
};

/**
 * Seamless marquee whose speed and direction are modulated by scroll velocity —
 * scroll down and it accelerates, scroll up and it runs backwards. This is the
 * horizontal beat in a page that otherwise only moves vertically.
 *
 * Track is duplicated and wrapped with a modulo on half its width, so it never
 * jumps and never overflows the page (the wrapper is overflow-hidden).
 */
export default function Marquee({
  children,
  baseSpeed = 34,
  className,
  reverse = false,
}: MarqueeProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [half, setHalf] = useState(0);

  const x = useMotionValue(0);

  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(velocity, {
    stiffness: 300,
    damping: 50,
    mass: 0.3,
  });
  // Scroll velocity becomes a signed multiplier on the base drift.
  const factor = useTransform(smoothVelocity, [-2500, 0, 2500], [-4, 1, 5], {
    clamp: true,
  });

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const measure = () => setHalf(el.scrollWidth / 2);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [children]);

  useAnimationFrame((_, delta) => {
    if (reduce || !half) return;
    const dir = reverse ? -1 : 1;
    const step = (baseSpeed * (delta / 1000)) * factor.get() * dir;
    let next = x.get() - step;
    // wrap into [-half, 0)
    next = ((next % half) + half) % half - half;
    x.set(next);
  });

  return (
    <div className={cn("relative w-full overflow-hidden", className)}>
      <div ref={trackRef} className="flex w-max">
        <motion.div className="flex shrink-0" style={reduce ? undefined : { x }}>
          {children}
        </motion.div>
        {!reduce && (
          <motion.div className="flex shrink-0" aria-hidden style={{ x }}>
            {children}
          </motion.div>
        )}
      </div>
    </div>
  );
}
