"use client";

import { create } from "zustand";
import { activitiesFor, type Rule } from "@games/sort-it/constants/activities";

export type SortScreen = "splash" | "pick" | "play" | "complete";

interface SortState {
  screen: SortScreen;
  /** Which rule is being practised. */
  rule: Rule;
  /** 0-based board inside that module. */
  index: number;

  setScreen: (s: SortScreen) => void;
  beginModule: (rule: Rule) => void;
  next: () => void;
}

/**
 * Session-only state — no `persist`. Nothing about a sorting run is worth
 * carrying between visits (the old per-module "boards finished" count was
 * saved but never read), so there is no saved value to validate.
 */
export const useSortStore = create<SortState>()((set) => ({
  screen: "splash",
  rule: "size",
  index: 0,

  setScreen: (screen) => set({ screen }),
  beginModule: (rule) => set({ rule, index: 0, screen: "play" }),

  // only a board being played can move on: a leaving board's late timer
  // (after Back, or browser Back) must not push the picker onwards
  next: () =>
    set((s) => {
      if (s.screen !== "play") return {};
      const next = s.index + 1;
      return next >= activitiesFor(s.rule).length
        ? { index: next, screen: "complete" as const }
        : { index: next };
    }),
}));
