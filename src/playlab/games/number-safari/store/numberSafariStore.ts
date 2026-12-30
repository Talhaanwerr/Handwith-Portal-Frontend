"use client";

import { create } from "zustand";
import { runLength, type Difficulty } from "@games/number-safari/constants/levels";

export type SafariScreen = "splash" | "pick" | "play" | "complete";

interface SafariState {
  screen: SafariScreen;
  /** Which run is being played. */
  difficulty: Difficulty;
  /** 0-based level within the run. */
  levelIndex: number;
  /** Wrong answers so far in this run — the stars at the end. */
  misses: number;

  setScreen: (s: SafariScreen) => void;
  /** Start a run from the top. */
  beginRun: (d: Difficulty) => void;
  /** Next level, or the finish line. */
  nextLevel: () => void;
  addMiss: () => void;
}

/**
 * Session-only state — no `persist`. A run's stars go to the report at its
 * end, which the page keeps; nothing here is read on a later visit, so there
 * is no saved value to validate.
 */
export const useSafariStore = create<SafariState>()((set) => ({
  screen: "splash",
  difficulty: "easy",
  levelIndex: 0,
  misses: 0,

  setScreen: (screen) => set({ screen }),

  beginRun: (difficulty) => set({ difficulty, levelIndex: 0, misses: 0, screen: "play" }),

  // only a level being played moves on: a leaving level's late timer
  // (after Back, or browser Back) must not push the picker onwards
  nextLevel: () =>
    set((s) => {
      if (s.screen !== "play") return {};
      const next = s.levelIndex + 1;
      return next < runLength(s.difficulty)
        ? { levelIndex: next }
        : { levelIndex: next, screen: "complete" as const };
    }),

  addMiss: () => set((s) => (s.screen === "play" ? { misses: s.misses + 1 } : {})),
}));
