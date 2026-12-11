"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { TOTAL_GROUPS, type LetterCase } from "@games/magnet-match/constants/letters";
import { asRecord, numberMap, oneOf, wholeNumber } from "@shared/utils/persisted";

export type MagnetScreen = "splash" | "play" | "complete";

const CASES: readonly LetterCase[] = ["upper", "lower"];

interface MagnetState {
  screen: MagnetScreen;
  /** 0-based index of the current letter group (TOTAL_GROUPS = finished) —
   *  always the place of the case being played. */
  groupIndex: number;
  /** Uppercase (letter names) or lowercase (phonics sounds). */
  letterCase: LetterCase;
  /** Each case's own place in the alphabet. The two are separate lessons
   *  (names, sounds), so finishing a group in one must not move the other. */
  places: Partial<Record<LetterCase, number>>;
  setLetterCase: (c: LetterCase) => void;
  setScreen: (s: MagnetScreen) => void;
  nextGroup: () => void;
  resetProgress: () => void;
}

export const useMagnetStore = create<MagnetState>()(
  persist(
    (set) => ({
      screen: "splash",
      groupIndex: 0,
      letterCase: "upper",
      places: {},
      // switching case swaps in that case's own place
      setLetterCase: (letterCase) =>
        set((s) =>
          s.letterCase === letterCase
            ? {}
            : {
                letterCase,
                groupIndex: s.places[letterCase] ?? 0,
                places: { ...s.places, [s.letterCase]: s.groupIndex },
              }
        ),
      setScreen: (screen) => set({ screen }),
      nextGroup: () =>
        set((s) => {
          // only a group being played moves on: a late timer from a level
          // that was left must not push the splash forwards
          if (s.screen !== "play") return {};
          const next = s.groupIndex + 1;
          const places = { ...s.places, [s.letterCase]: next };
          return next >= TOTAL_GROUPS
            ? { groupIndex: next, places, screen: "complete" }
            : { groupIndex: next, places };
        }),
      resetProgress: () =>
        set((s) => ({ groupIndex: 0, places: { ...s.places, [s.letterCase]: 0 } })),
    }),
    {
      name: "magnet-match-progress",
      // screen is session flow, not progress — refresh re-enters via splash
      partialize: (s) => ({
        groupIndex: s.groupIndex,
        letterCase: s.letterCase,
        places: { ...s.places, [s.letterCase]: s.groupIndex },
      }),
      // what comes back is checked: a group index outside 0–TOTAL_GROUPS
      // would index GROUPS with nothing. Saves from before `places` carry
      // their one groupIndex over as the saved case's place.
      merge: (persisted, current) => {
        const saved = asRecord(persisted);
        const letterCase = oneOf(saved?.letterCase, CASES, "upper");
        const places = numberMap(saved?.places, CASES, 0, TOTAL_GROUPS);
        const groupIndex = places[letterCase] ?? wholeNumber(saved?.groupIndex, 0, TOTAL_GROUPS, 0);
        return {
          ...current,
          letterCase,
          groupIndex,
          places: { ...places, [letterCase]: groupIndex },
        };
      },
    }
  )
);
