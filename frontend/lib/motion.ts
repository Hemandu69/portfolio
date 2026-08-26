import type { Transition, Variants } from "framer-motion";

/**
 * Shared motion vocabulary. Every animated component pulls from here so the whole
 * site moves like one object instead of twelve components that each guessed.
 */

type Bezier = [number, number, number, number];

export const EASE: Record<"out" | "inOut" | "soft" | "expo", Bezier> = {
  /** primary — decelerate hard, settle soft. Matches the site's original curve. */
  out: [0.16, 1, 0.3, 1],
  /** curtains, scene swaps, anything that leaves and arrives */
  inOut: [0.76, 0, 0.24, 1],
  /** gentle, for small supporting elements */
  soft: [0.33, 1, 0.68, 1],
  /** sharp — use sparingly, reads as expensive when it's rare */
  expo: [0.87, 0, 0.13, 1],
};

export const SPRING: Record<"snap" | "soft" | "heavy", Transition> = {
  snap: { type: "spring", stiffness: 380, damping: 30, mass: 0.5 },
  soft: { type: "spring", stiffness: 140, damping: 28, mass: 0.7 },
  heavy: { type: "spring", stiffness: 70, damping: 24, mass: 1.1 },
};

export const DUR = {
  fast: 0.4,
  base: 0.75,
  slow: 1.15,
  scene: 1.6,
} as const;

export const STAGGER = {
  tight: 0.035,
  base: 0.07,
  loose: 0.13,
} as const;

export const VIEWPORT = { once: true, amount: 0.45 } as const;

/** Softer trigger for tall blocks that can't clear a 45% threshold. */
export const VIEWPORT_TALL = { once: true, amount: 0.15 } as const;

export function fadeUp(i = 0, distance = 26): Variants {
  return {
    hidden: { opacity: 0, y: distance },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: DUR.slow, delay: i * STAGGER.base, ease: EASE.out },
    },
  };
}

export function clipReveal(i = 0): Variants {
  return {
    hidden: { opacity: 0, clipPath: "inset(0% 0% 100% 0%)" },
    show: {
      opacity: 1,
      clipPath: "inset(0% 0% 0% 0%)",
      transition: { duration: DUR.scene, delay: i * STAGGER.loose, ease: EASE.out },
    },
  };
}

export function scaleIn(i = 0): Variants {
  return {
    hidden: { opacity: 0, scale: 0.96 },
    show: {
      opacity: 1,
      scale: 1,
      transition: { duration: DUR.base, delay: i * STAGGER.base, ease: EASE.out },
    },
  };
}

/** Clamp helper for velocity-driven transforms. */
export function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}
