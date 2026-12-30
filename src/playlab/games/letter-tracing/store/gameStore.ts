"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  GameScreen,
  GameProgress,
  StickerTheme,
  Module,
  PracticeMode,
} from "@shared/kits/tracing/types";
import {
  symbolsFor,
  LETTER_SYMBOLS,
  LOWERCASE_SYMBOLS,
  NUMBER_SYMBOLS,
} from "@games/letter-tracing/constants/symbols";
import { asRecord, wholeNumber, oneOf } from "@shared/utils/persisted";
import { getThemeForProgress } from "@games/letter-tracing/constants/rewards";
import {
  buildRun,
  jumpRunTo,
  advanceRun,
  type LetterRun,
  type RunIntent,
} from "@shared/utils/progression";

interface GameState {
  screen: GameScreen;
  module: Module;
  /** Chosen once per session; null until the child picks Free or 5 Star */
  practiceMode: PracticeMode | null;
  /** This session's letter queue — session-only, never persisted. See
   *  @shared/utils/progression: it is what makes Start from A replay letters
   *  the child has already completed instead of skipping them. */
  run: LetterRun | null;
  progress: GameProgress;
  lowercaseProgress: GameProgress;
  numbersProgress: GameProgress;

  // Actions
  setScreen: (screen: GameScreen) => void;
  setModule: (module: Module) => void;
  setPracticeMode: (mode: PracticeMode) => void;
  goToLetter: (index: number) => void;
  beginRun: (startAt: string | number, intent: RunIntent) => void;
  jumpTo: (letter: string) => void;
  /** Step to the next letter; false when the run is finished. */
  advance: () => boolean;
  completeCurrentLetter: () => void;
  /** The run's last letter is done: the end. A module with every letter done
   *  starts over, so the next play (the report's Replay) opens a shelf with
   *  nothing ticked. A run that ended with letters still open keeps them, and
   *  the other modules keep their own progress. */
  finishModule: () => void;
}

/** The progress record for whichever module is active — one place, so the
 *  three near-identical branches below never drift apart. */
function currentProgressOf(state: {
  module: Module;
  progress: GameProgress;
  lowercaseProgress: GameProgress;
  numbersProgress: GameProgress;
}): GameProgress {
  if (state.module === "lowercase") return state.lowercaseProgress;
  if (state.module === "numbers") return state.numbersProgress;
  return state.progress;
}

const defaultProgress: GameProgress = {
  currentLetterIndex: 0,
  completedLetters: [],
  unlockedStickers: [],
  currentTheme: "garden",
};

const THEMES: readonly StickerTheme[] = ["garden", "ocean", "sky", "forest", "safari", "space"];

/** One module's saved record, checked field by field: an index outside the
 *  module's symbols (the shelf and the tracing screen index their data with
 *  it, and a bad one crashed the game) falls back to 0, and only symbols the
 *  module really has are kept as completed. */
function readProgress(value: unknown, symbols: readonly string[]): GameProgress {
  const saved = asRecord(value);
  if (!saved) return { ...defaultProgress };
  const strings = (v: unknown) =>
    Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  return {
    currentLetterIndex: wholeNumber(saved.currentLetterIndex, 0, symbols.length - 1, 0),
    completedLetters: [...new Set(strings(saved.completedLetters))].filter((l) =>
      symbols.includes(l)
    ),
    unlockedStickers: [...new Set(strings(saved.unlockedStickers))],
    currentTheme: oneOf(saved.currentTheme, THEMES, "garden"),
  };
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      screen: "splash",
      module: "uppercase",
      practiceMode: null,
      run: null,
      progress: { ...defaultProgress },
      lowercaseProgress: { ...defaultProgress },
      numbersProgress: { ...defaultProgress },

      setScreen: (screen) => set({ screen }),

      // Switching modules KILLS the session run: a run is a queue of one
      // module's symbols, and advancing a numbers session along a leftover
      // lowercase queue is how "1" repeated forever (every indexOf missed and
      // was masked to 0). A fresh module always builds a fresh run.
      setModule: (module) => set({ module, run: null }),

      setPracticeMode: (practiceMode) => set({ practiceMode }),

      beginRun: (startAt, intent) => {
        const { module } = get();
        const all = symbolsFor(module);
        const completed = currentProgressOf(get()).completedLetters;
        const run = buildRun(all, startAt, completed, intent);
        set({ run });
        get().goToLetter(Math.max(0, all.indexOf(run.queue[0] ?? all[0])));
      },

      jumpTo: (letter) => {
        const { module, run } = get();
        const all = symbolsFor(module);
        const completed = currentProgressOf(get()).completedLetters;
        const next = run ? jumpRunTo(run, letter) : buildRun(all, letter, completed, "fresh");
        set({ run: next });
        get().goToLetter(Math.max(0, all.indexOf(letter)));
      },

      advance: () => {
        const { run, module } = get();
        const all = symbolsFor(module);
        if (!run) return false;
        const stepped = advanceRun(run);
        set({ run: stepped.run });
        if (stepped.isDone) return false;
        // A symbol the module doesn't know means the run belongs to some other
        // state (it cannot happen in a healthy session). End the run rather
        // than mask the miss — Math.max(0, -1) here is what turned a stale
        // queue into the same first symbol repeating forever.
        const idx = all.indexOf(stepped.run.queue[stepped.run.index]);
        if (idx < 0) return false;
        get().goToLetter(idx);
        return true;
      },

      goToLetter: (index) => {
        const { module } = get();
        if (module === "lowercase") {
          set((state) => ({
            lowercaseProgress: { ...state.lowercaseProgress, currentLetterIndex: index },
          }));
        } else if (module === "numbers") {
          set((state) => ({
            numbersProgress: { ...state.numbersProgress, currentLetterIndex: index },
          }));
        } else {
          set((state) => ({
            progress: { ...state.progress, currentLetterIndex: index },
          }));
        }
      },

      completeCurrentLetter: () => {
        const { progress, lowercaseProgress, numbersProgress, module } = get();
        const currentProgress =
          module === "lowercase"
            ? lowercaseProgress
            : module === "numbers"
              ? numbersProgress
              : progress;
        const letter = symbolsFor(module)[currentProgress.currentLetterIndex];

        if (!letter) return;

        const completedLetters = currentProgress.completedLetters.includes(letter)
          ? currentProgress.completedLetters
          : [...currentProgress.completedLetters, letter];

        const stickerId = `sticker-${currentProgress.currentLetterIndex}`;
        const unlockedStickers = currentProgress.unlockedStickers.includes(stickerId)
          ? currentProgress.unlockedStickers
          : [...currentProgress.unlockedStickers, stickerId];

        const newTheme: StickerTheme = getThemeForProgress(completedLetters.length);

        const updated = {
          ...currentProgress,
          completedLetters,
          unlockedStickers,
          currentTheme: newTheme,
        };

        if (module === "lowercase") {
          set({ lowercaseProgress: updated });
        } else if (module === "numbers") {
          set({ numbersProgress: updated });
        } else {
          set({ progress: updated });
        }
      },

      finishModule: () =>
        set((s) => {
          const key =
            s.module === "lowercase"
              ? "lowercaseProgress"
              : s.module === "numbers"
                ? "numbersProgress"
                : "progress";
          const full = s[key].completedLetters.length >= symbolsFor(s.module).length;
          return full
            ? { [key]: { ...defaultProgress }, run: null, screen: "completion" }
            : { run: null, screen: "completion" };
        }),
    }),
    {
      name: "letter-tracing-progress",
      // v1: the lowercase module's canonical symbols became lowercase (they
      // were wrongly uppercase, which broke every indexOf against its data).
      // Saved lowercase completions from v0 are uppercase strings — lowercase
      // them once here so a child's record survives the fix.
      version: 1,
      migrate: (persisted, version) => {
        const state = (asRecord(persisted) ?? {}) as Partial<GameState>;
        const lower = asRecord(state?.lowercaseProgress);
        if (version < 1 && lower) {
          const done = Array.isArray(lower.completedLetters) ? lower.completedLetters : [];
          state.lowercaseProgress = {
            ...(lower as unknown as GameProgress),
            completedLetters: done.map((l) => String(l).toLowerCase()),
          };
        }
        return state as GameState;
      },
      merge: (persisted, current) => {
        const saved = asRecord(persisted);
        return {
          ...current,
          progress: readProgress(saved?.progress, LETTER_SYMBOLS),
          lowercaseProgress: readProgress(saved?.lowercaseProgress, LOWERCASE_SYMBOLS),
          numbersProgress: readProgress(saved?.numbersProgress, NUMBER_SYMBOLS),
        };
      },
      partialize: (state) => ({
        progress: state.progress,
        lowercaseProgress: state.lowercaseProgress,
        numbersProgress: state.numbersProgress,
      }),
    }
  )
);
