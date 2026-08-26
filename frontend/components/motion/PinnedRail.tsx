"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useScroll, useSpring, useTransform, useReducedMotion } from "framer-motion";
import useMediaQuery, { useFinePointer } from "@/lib/useMediaQuery";
import { cn } from "@/lib/utils";

type PinnedRailProps = {
  children: ReactNode;
  className?: string;
  /** extra scroll runway beyond the horizontal distance, as a multiple of viewport height */
  runway?: number;
};

/**
 * Pins a viewport-height stage and converts vertical scroll into horizontal
 * travel across the track. The signature "expensive site" move.
 *
 * Degrades to a plain horizontally-scrollable strip when the pointer is coarse
 * or motion is reduced — pinning fights touch scroll and never feels right there.
 */
export default function PinnedRail({ children, className, runway = 0.6 }: PinnedRailProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  // Live queries, so resizing across the breakpoint switches modes instead of
  // leaving the rail pinned at a width where it no longer fits. Both hooks are
  // called unconditionally — `&&` on the calls themselves would skip one.
  const fine = useFinePointer();
  const wide = useMediaQuery("(min-width: 1024px)");
  const enabled = fine && wide;
  const [distance, setDistance] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    const viewport = viewportRef.current;
    if (!track || !viewport) return;
    const measure = () => {
      // The track is w-max, so its own clientWidth == scrollWidth. Measure how
      // far it must travel for its right edge to meet the sticky viewport's.
      setDistance(Math.max(0, track.scrollWidth - viewport.clientWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    ro.observe(viewport);
    return () => ro.disconnect();
  }, [children, enabled]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const rawX = useTransform(scrollYProgress, [0, 1], [0, -distance]);
  const x = useSpring(rawX, { stiffness: 160, damping: 30, mass: 0.4 });

  const active = enabled && !reduce && distance > 0;

  // One tree, no branching. Two reasons this matters:
  //  - useScroll's target must always be a mounted, hydrated element. Attaching
  //    sectionRef in only one branch makes motion throw "Target ref is defined
  //    but not hydrated" on the render where the branch flips.
  //  - viewportRef/trackRef must stay mounted for measurement to ever run,
  //    otherwise `distance` stays 0 and `active` can never become true.
  return (
    <div
      ref={sectionRef}
      style={
        active
          ? { height: `calc(100vh + ${distance}px + ${runway * 100}vh)` }
          : undefined
      }
      className={className}
    >
      <div
        ref={viewportRef}
        className={cn(
          active
            ? "sticky top-0 flex h-screen items-center overflow-hidden"
            : "no-scrollbar w-full overflow-x-auto"
        )}
      >
        <motion.div ref={trackRef} className="flex w-max" style={active ? { x } : undefined}>
          {children}
        </motion.div>
      </div>
    </div>
  );
}
