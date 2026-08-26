"use client";

import { useEffect, useRef, useState } from "react";

export type ScrollTelemetry = {
  /** 0–1 document progress, quantised to ~2% steps */
  depth: number;
  /** total distance travelled in px, quantised to ~500px steps */
  distancePx: number;
  /** no scroll input for `idleMs` while the page is visible */
  isIdle: boolean;
  /** rapid direction reversals — someone scrubbing up and down */
  rageCount: number;
  reachedBottom: boolean;
  direction: "up" | "down";
};

type Options = {
  idleMs?: number;
  /** commit a new depth value only after this much change */
  depthStep?: number;
  /** commit a new distance value only after this many px */
  distanceStep?: number;
};

const INITIAL: ScrollTelemetry = {
  depth: 0,
  distancePx: 0,
  isIdle: false,
  rageCount: 0,
  reachedBottom: false,
  direction: "down",
};

/**
 * Watches *how* the page is being scrolled, not just where. Everything is
 * quantised so React state settles a handful of times per session rather than
 * once per frame — the whole point is that this costs nothing.
 */
export default function useScrollTelemetry({
  idleMs = 25000,
  depthStep = 0.02,
  distanceStep = 500,
}: Options = {}): ScrollTelemetry {
  const [state, setState] = useState<ScrollTelemetry>(INITIAL);

  // A ref mirror of the last committed value. The effect must never read
  // `state` directly — its closure is created once and would go stale.
  const committed = useRef<ScrollTelemetry>(INITIAL);
  const lastY = useRef(0);
  const total = useRef(0);
  const dir = useRef<"up" | "down">("down");
  const flips = useRef(0);
  const lastFlipAt = useRef(0);
  const rage = useRef(0);
  const bottom = useRef(false);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const raf = useRef(0);

  useEffect(() => {
    lastY.current = window.scrollY;

    const commit = (next: ScrollTelemetry) => {
      committed.current = next;
      setState(next);
    };

    const armIdle = () => {
      if (idleTimer.current) clearTimeout(idleTimer.current);
      idleTimer.current = setTimeout(() => {
        if (document.visibilityState === "visible" && !committed.current.isIdle) {
          commit({ ...committed.current, isIdle: true });
        }
      }, idleMs);
    };

    const read = () => {
      raf.current = 0;
      const y = window.scrollY;
      const delta = y - lastY.current;
      const travelled = Math.abs(delta);
      lastY.current = y;
      if (!travelled) return;

      total.current += travelled;

      const nextDir: "up" | "down" = delta > 0 ? "down" : "up";
      const now = performance.now();
      if (nextDir !== dir.current) {
        // A reversal within 400ms of the previous one counts toward rage.
        if (now - lastFlipAt.current < 400) flips.current += 1;
        else flips.current = 1;
        lastFlipAt.current = now;
        dir.current = nextDir;
        if (flips.current >= 4) {
          flips.current = 0;
          rage.current += 1;
        }
      }

      const max = document.documentElement.scrollHeight - window.innerHeight;
      const depth = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      if (depth > 0.985) bottom.current = true;

      const prev = committed.current;
      const worthCommitting =
        Math.abs(depth - prev.depth) >= depthStep ||
        total.current - prev.distancePx >= distanceStep ||
        bottom.current !== prev.reachedBottom ||
        rage.current !== prev.rageCount ||
        prev.isIdle;

      if (!worthCommitting) return;

      commit({
        depth,
        distancePx: Math.round(total.current),
        isIdle: false,
        rageCount: rage.current,
        reachedBottom: bottom.current,
        direction: dir.current,
      });
    };

    const onScroll = () => {
      armIdle();
      if (!raf.current) raf.current = requestAnimationFrame(read);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    armIdle();

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf.current) cancelAnimationFrame(raf.current);
      if (idleTimer.current) clearTimeout(idleTimer.current);
    };
  }, [idleMs, depthStep, distanceStep]);

  return state;
}
