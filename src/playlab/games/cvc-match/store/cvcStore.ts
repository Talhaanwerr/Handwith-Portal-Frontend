"use client";

import { create } from "zustand";
import { MODULES } from "@shared/art/cvc-match/words";

export type CvcScreen = "splash" | "pick" | "play" | "complete";

interface CvcState {
  screen: CvcScreen;
  /** Which sound is being practised. */
  moduleId: string;
  /** 0-based board inside that module. */
  boardIndex: number;
  /** Wrong drops on the current board — the stars at the end of it. */
  misses: number;

  setScreen: (s: CvcScreen) => void;
  /** Start a module from its first board. */
  beginModule: (moduleId: string) => void;
  nextBoard: (boardCount: number) => void;
  addMiss: () => void;
}

/**
 * Session-only state — no `persist`. The stars of a run go to the report at
 * its end, which the page keeps; nothing here is read on a later visit, so
 * there is no saved value to validate.
 */
export const useCvcStore = create<CvcState>()((set) => ({
  screen: "splash",
  moduleId: MODULES[0].id,
  boardIndex: 0,
  misses: 0,

  setScreen: (screen) => set({ screen }),
  beginModule: (moduleId) => set({ moduleId, boardIndex: 0, misses: 0, screen: "play" }),

  nextBoard: (boardCount) =>
    set((s) => {
      const next = s.boardIndex + 1;
      return next >= boardCount
        ? { boardIndex: next, screen: "complete" as const }
        : { boardIndex: next, misses: 0 };
    }),

  addMiss: () => set((s) => ({ misses: s.misses + 1 })),
}));
