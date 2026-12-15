"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { buildRun, advanceRun, type LetterRun, type RunIntent } from "@shared/utils/progression";
import { ALPHA, type MatchDifficulty } from "@games/pirate-match/constants/rounds";
import { asRecord, oneOf } from "@shared/utils/persisted";

const DIFFICULTIES: readonly MatchDifficulty[] = ["easy", "hard"];

interface LettersDone {
  done: string[];
  doneLower: string[];
}

/** A saved letter list, keeping only real A–Z letters, once each. */
function savedLetters(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((l): l is string => typeof l === "string"))].filter((l) =>
    ALPHA.includes(l)
  );
}

export type LetterCase = "upper" | "lower";
export type MatchScreen = "splash" | "case" | "difficulty" | "start" | "level" | "complete";

/**
 * Pirate Match's session — the portal's standard alphabet-game shape:
 * canonical UPPERCASE letters, per-case progress (matching "b" to its
 * picture is different learning from "B"), flow state never persisted.
 * One target letter is marked done per round; its two companions are
 * practice, so a run is exactly 26 rounds and Continue means what it means
 * in every other game.
 */
interface MatchState {
  screen: MatchScreen;
  letterCase: LetterCase;
  /** Which letters the distractors are drawn from — see constants/rounds.ts.
   *  A preference, so it persists alongside the case the child plays in. */
  difficulty: MatchDifficulty;
  currentLetter: string;
  run: LetterRun | null;
  /** The letters done in the difficulty being played. Easy and Hard are
   *  separate lessons, so each keeps its own pair of lists (`byDifficulty`)
   *  and switching swaps them in. */
  done: string[];
  doneLower: string[];
  byDifficulty: Partial<Record<MatchDifficulty, LettersDone>>;
  setScreen: (s: MatchScreen) => void;
  setCase: (c: LetterCase) => void;
  setDifficulty: (d: MatchDifficulty) => void;
  markDone: (l: string) => void;
  beginRun: (startAt: string | number, intent: RunIntent) => void;
  /** Step to the next letter; false when the run is finished. */
  advance: () => boolean;
  resetProgress: (c?: LetterCase) => void;
}

export const useMatchStore = create<MatchState>()(
  persist(
    (set, get) => ({
      screen: "splash",
      letterCase: "upper",
      difficulty: "easy",
      currentLetter: "A",
      run: null,
      done: [],
      doneLower: [],
      byDifficulty: {},
      setScreen: (screen) => set({ screen }),
      setCase: (letterCase) => set({ letterCase }),
      setDifficulty: (difficulty) =>
        set((s) => {
          if (difficulty === s.difficulty) return {};
          const byDifficulty = {
            ...s.byDifficulty,
            [s.difficulty]: { done: s.done, doneLower: s.doneLower },
          };
          return {
            difficulty,
            byDifficulty,
            done: byDifficulty[difficulty]?.done ?? [],
            doneLower: byDifficulty[difficulty]?.doneLower ?? [],
          };
        }),

      beginRun: (startAt, intent) =>
        set((s) => {
          const finished = s.letterCase === "lower" ? s.doneLower : s.done;
          const run = buildRun(ALPHA, startAt, finished, intent);
          return { run, currentLetter: run.queue[0] ?? "A" };
        }),

      advance: () => {
        const s = get();
        if (!s.run) return false;
        const { run, isDone } = advanceRun(s.run);
        if (isDone) {
          set({ run });
          return false;
        }
        set({ run, currentLetter: run.queue[run.index] });
        return true;
      },

      markDone: (l) =>
        set((s) => {
          const key = s.letterCase === "lower" ? "doneLower" : "done";
          const letter = l.toUpperCase();
          if (s[key].includes(letter)) return {};
          return { [key]: [...s[key], letter] } as Partial<MatchState>;
        }),

      resetProgress: (c) =>
        set((s) => {
          const key = (c ?? s.letterCase) === "lower" ? "doneLower" : "done";
          return { [key]: [] } as Partial<MatchState>;
        }),
    }),
    {
      name: "pirate-match-progress",
      partialize: (s) => ({
        done: s.done,
        doneLower: s.doneLower,
        byDifficulty: {
          ...s.byDifficulty,
          [s.difficulty]: { done: s.done, doneLower: s.doneLower },
        },
        letterCase: s.letterCase,
        difficulty: s.difficulty,
      }),
      // What comes back is checked field by field. Saves from before
      // byDifficulty carry their one pair of lists over as the saved
      // difficulty's.
      merge: (persisted, current) => {
        const saved = asRecord(persisted);
        const difficulty = oneOf(saved?.difficulty, DIFFICULTIES, "easy");
        const savedBy = asRecord(saved?.byDifficulty);
        const byDifficulty: Partial<Record<MatchDifficulty, LettersDone>> = {};
        for (const d of DIFFICULTIES) {
          const one = asRecord(savedBy?.[d]);
          if (one)
            byDifficulty[d] = {
              done: savedLetters(one.done),
              doneLower: savedLetters(one.doneLower),
            };
        }
        const live = byDifficulty[difficulty] ?? {
          done: savedLetters(saved?.done),
          doneLower: savedLetters(saved?.doneLower),
        };
        return {
          ...current,
          letterCase: oneOf(saved?.letterCase, ["upper", "lower"] as const, "upper"),
          difficulty,
          byDifficulty,
          done: live.done,
          doneLower: live.doneLower,
        };
      },
    }
  )
);

/** The progress list for a case — read this rather than picking a field. */
export function doneFor(state: Pick<MatchState, "done" | "doneLower">, c: LetterCase): string[] {
  return c === "lower" ? state.doneLower : state.done;
}

/** Display form of a canonical letter. Data and clip ids stay uppercase. */
export function displayLetter(letter: string, c: LetterCase): string {
  return c === "lower" ? letter.toLowerCase() : letter.toUpperCase();
}
