"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { asRecord, wholeNumber } from "@shared/utils/persisted";
import { TOTAL_LEVELS, levelsOf } from "@games/counting-numbers/constants/levels";
import type { Level } from "@games/counting-numbers/constants/levels";

export type CountingScreen = "title" | "play" | "final";

interface CountingState {
  screen: CountingScreen;
  /** 0-based index of the current level (the run's length = finished). */
  levelIndex: number;
  setScreen: (s: CountingScreen) => void;
  /** The level is done: on to the next, or to the summary after the last. */
  nextLevel: () => void;
  resetProgress: () => void;
}

/** One run of levels with its own saved place: `total` levels long. */
function makeCountingStore(name: string, total: number) {
  return create<CountingState>()(
    persist(
      (set) => ({
        screen: "title",
        levelIndex: 0,
        setScreen: (screen) => set({ screen }),
        // only a level being played moves on: a late timer (the friend's
        // cheer after Back, say) must not push the title screen onwards
        nextLevel: () =>
          set((s) => {
            if (s.screen !== "play") return {};
            const next = s.levelIndex + 1;
            return next >= total ? { levelIndex: next, screen: "final" } : { levelIndex: next };
          }),
        resetProgress: () => set({ levelIndex: 0 }),
      }),
      {
        name,
        // screen is session flow, not progress — a refresh re-enters via the title
        partialize: (s) => ({ levelIndex: s.levelIndex }),
        // a saved place that is not a level of this run (or its end) is dropped
        merge: (persisted, current) => ({
          ...current,
          levelIndex: wholeNumber(asRecord(persisted)?.levelIndex, 0, total, 0),
        }),
      }
    )
  );
}

/** The whole game: every level, in its mixed order. */
export const useCountingStore = makeCountingStore("counting-numbers-progress", TOTAL_LEVELS);

/** Each LESSON (Counting, Missing Number, Match) is one kind of level only,
 *  with a saved place of its own, so it never moves the whole game's. */
const lessonStore = (kind: Level["kind"]) =>
  makeCountingStore(`counting-numbers-${kind}-progress`, levelsOf(kind).length);
export const useCountRun = lessonStore("count");
export const useSequenceRun = lessonStore("sequence");
export const useMatchRun = lessonStore("match");
