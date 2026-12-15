"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { TOTAL_ROUNDS } from "@games/feed-the-shark/constants/letters";
import { asRecord, numberMap, oneOf, wholeNumber } from "@shared/utils/persisted";

export type SharkScreen = "splash" | "play" | "complete";
/** "one" — the original one-fish-at-a-time flow; "both" — both fish active */
export type SharkMode = "one" | "both";

const MODES: readonly SharkMode[] = ["one", "both"];

interface SharkState {
  screen: SharkScreen;
  /** 0–12 — the letter pair the child is currently on (13 = finished) —
   *  always the place of the mode being played */
  roundIndex: number;
  mode: SharkMode;
  /** Each mode's own place in the rounds. The two are separate lessons, so
   *  a pair finished in one must not move the other on. */
  places: Partial<Record<SharkMode, number>>;
  setMode: (m: SharkMode) => void;
  setScreen: (s: SharkScreen) => void;
  /** Advance one round; lands on "complete" after the final (Y–Z) pair */
  nextRound: () => void;
  resetProgress: () => void;
}

export const useSharkStore = create<SharkState>()(
  persist(
    (set) => ({
      screen: "splash",
      roundIndex: 0,
      mode: "one",
      places: {},
      // switching mode swaps in that mode's own place
      setMode: (mode) =>
        set((s) =>
          s.mode === mode
            ? {}
            : {
                mode,
                roundIndex: s.places[mode] ?? 0,
                places: { ...s.places, [s.mode]: s.roundIndex },
              }
        ),
      setScreen: (screen) => set({ screen }),
      nextRound: () =>
        set((s) => {
          // only a round being played moves on: a late timer from a level
          // that was left must not push the splash forwards
          if (s.screen !== "play") return {};
          const next = s.roundIndex + 1;
          const places = { ...s.places, [s.mode]: next };
          return next >= TOTAL_ROUNDS
            ? { roundIndex: next, places, screen: "complete" }
            : { roundIndex: next, places };
        }),
      resetProgress: () => set((s) => ({ roundIndex: 0, places: { ...s.places, [s.mode]: 0 } })),
    }),
    {
      name: "feed-the-shark-progress",
      // screen is session flow, not progress — refresh always re-enters via splash
      partialize: (s) => ({
        roundIndex: s.roundIndex,
        mode: s.mode,
        places: { ...s.places, [s.mode]: s.roundIndex },
      }),
      // what comes back is checked: a round outside 0–TOTAL_ROUNDS would
      // index ROUNDS with nothing. Saves from before `places` carry their one
      // roundIndex over as the saved mode's place.
      merge: (persisted, current) => {
        const saved = asRecord(persisted);
        const mode = oneOf(saved?.mode, MODES, "one");
        const places = numberMap(saved?.places, MODES, 0, TOTAL_ROUNDS);
        const roundIndex = places[mode] ?? wholeNumber(saved?.roundIndex, 0, TOTAL_ROUNDS, 0);
        return { ...current, mode, roundIndex, places: { ...places, [mode]: roundIndex } };
      },
    }
  )
);
