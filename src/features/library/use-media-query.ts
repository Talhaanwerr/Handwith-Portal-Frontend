"use client";

import { useSyncExternalStore } from "react";

/** Whether a CSS media query matches now (false on the server). */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

/** A phone held sideways (or any short window): thinner player bar, icon-only pill. */
export const SHORT_SCREEN = "(max-height: 500px)";
export const SM_UP = "(min-width: 640px)";

/** Player bar height in px — the minimized game adds it on top of its 70%. */
export function playerBarHeight(short: boolean, smUp: boolean): number {
  if (short) return 48;
  return smUp ? 64 : 56;
}
