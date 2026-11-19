"use client";

/**
 * Body scroll lock that also pauses Lenis.
 *
 * Setting `overflow: hidden` on <html> is not enough on its own: Lenis drives
 * scrolling with its own rAF loop and will happily keep moving the page behind
 * an open overlay. Anything that opens a modal must go through here.
 */

type Scroller = { stop: () => void; start: () => void };

let scroller: Scroller | null = null;
let locks = 0;

export function registerScroller(instance: Scroller | null) {
  scroller = instance;
  if (locks > 0) scroller?.stop();
}

export function lockScroll() {
  locks += 1;
  if (locks > 1) return;
  document.documentElement.style.overflow = "hidden";
  scroller?.stop();
}

export function unlockScroll() {
  locks = Math.max(0, locks - 1);
  if (locks > 0) return;
  document.documentElement.style.overflow = "";
  scroller?.start();
}
