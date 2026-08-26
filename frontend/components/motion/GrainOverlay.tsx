"use client";

import { useReducedMotion } from "framer-motion";

/**
 * Film grain + vignette. The single highest-value-per-byte effect on the site:
 * it kills the flat "CSS gradient" look and makes the black read as printed ink.
 *
 * z-45 sits under the nav (z-50), loader (z-1000) and cursor (z-99999).
 */
export default function GrainOverlay() {
  const reduce = useReducedMotion();

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[45]">
      {/* vignette — pulls focus to the centre of the viewport */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.55) 100%)",
        }}
      />
      {/* grain — oversized so the drift transform never reveals an edge */}
      <div
        className={
          reduce
            ? "absolute -inset-[80px]"
            : "absolute -inset-[80px] grain-drift"
        }
        style={{
          opacity: 0.042,
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)'/%3E%3C/svg%3E\")",
          backgroundSize: "200px 200px",
        }}
      />
    </div>
  );
}
