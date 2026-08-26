"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { registerScroller } from "@/lib/scrollLock";

export default function SmoothScroll() {
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isCoarse = window.matchMedia("(pointer: coarse)").matches;

    if (prefersReduced || isCoarse) return;

    const lenis = new Lenis({
      // Slightly longer glide with an exponential settle — the wheel feels
      // weighted rather than springy, which is what reads as considered.
      duration: 1.25,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      wheelMultiplier: 0.92,
      touchMultiplier: 1.4,
    });

    // Lenis mutates real scrollTop, so window "scroll" events still fire and
    // framer-motion's useScroll stays in sync without extra wiring.
    registerScroller(lenis);

    let rafId: number;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      registerScroller(null);
      lenis.destroy();
    };
  }, []);

  return null;
}
