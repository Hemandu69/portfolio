"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Subscribes to a media query.
 *
 * Deliberately not `useState` + `useEffect`: that pattern reads the query once
 * on mount and then goes stale, so resizing past a breakpoint (or toggling OS
 * reduced-motion) leaves the component on the wrong branch until remount.
 * `useSyncExternalStore` keeps it live and gives SSR a defined `false` snapshot,
 * so the server always renders the conservative fallback and hydration matches.
 */
export default function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    [query]
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  );
}

/** Pointer is a real mouse — hover and fine positioning are meaningful. */
export function useFinePointer(): boolean {
  return useMediaQuery("(pointer: fine)");
}
