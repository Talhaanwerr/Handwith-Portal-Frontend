"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  buildRun,
  jumpRunTo,
  advanceRun,
  type LetterRun,
  type RunIntent,
} from "@shared/utils/progression";
import type { PopMode } from "@games/ocean-abc/constants/pop";
import { asRecord, oneOf } from "@shared/utils/persisted";

export type LetterCase = "upper" | "lower";
export type OceanScreen = "splash" | "mode" | "modules" | "popMode" | "grid" | "level" | "complete";

/**
 * The three things a child does with each letter, in order:
 *   build it from pieces → pop the bubbles it rises in → write it.
 * A stage cursor rather than three screens: they share one world and one
 * letter, so they are beats within a level, not separate destinations. Back
 * therefore leaves the whole letter, which is what a child expects.
 */
export type Stage = "build" | "pop" | "trace";
export const STAGES: readonly Stage[] = ["build", "pop", "trace"];

/** Which activity the child picked after choosing BIG/small letters:
 *  everything, or one module on its own. */
export type OceanModule = "combined" | "build" | "pop" | "trace";

/** The stages a letter plays under a module — "combined" is all three in
 *  order; a single module is just itself. One list drives the level, the
 *  star row and nextStage, so no screen needs to know which module runs. */
export function stagesFor(module: OceanModule): readonly Stage[] {
  return module === "combined" ? STAGES : [module];
}

/** Letters are always stored UPPERCASE — only the DISPLAY case changes — so
 *  one progression implementation serves both modes. */
const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

/**
 * Whose "letters done" a game is keeping. Bubble Pop's two endings are two
 * separate lessons (five pops, or unlimited), so each keeps its own list;
 * the voyage and its build / trace modules keep the one they always shared.
 */
type Track = "main" | "pop-five" | "pop-unlimited";
const TRACKS: readonly Track[] = ["main", "pop-five", "pop-unlimited"];
const trackOf = (s: { module: OceanModule; popMode: PopMode }): Track =>
  s.module === "pop" ? (s.popMode === "unlimited" ? "pop-unlimited" : "pop-five") : "main";

interface TrackProgress {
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

/**
 * The fields that change when a module / pop-mode pick moves the game onto
 * another track: the lists being left are filed under their track, and the
 * new track's lists come out.
 */
function switchTrack(
  s: OceanState,
  next: { module: OceanModule; popMode: PopMode }
): Partial<OceanState> {
  const from = trackOf(s);
  const to = trackOf(next);
  if (from === to) return {};
  const tracks = { ...s.tracks, [from]: { done: s.done, doneLower: s.doneLower } };
  return {
    tracks,
    done: tracks[to]?.done ?? [],
    doneLower: tracks[to]?.doneLower ?? [],
  };
}

interface OceanState {
  screen: OceanScreen;
  letterCase: LetterCase;
  currentLetter: string;
  stage: Stage;
  module: OceanModule;
  /** How a standalone Bubble Pop round ends — five correct pops, or when the
   *  child presses Next. Only the "pop" module asks; the combined voyage
   *  always plays the five-pop round so the letter still finishes. */
  popMode: PopMode;
  run: LetterRun | null;
  /** Progress per case — building "A" is different learning from "a", so
   *  each case earns its own finale (the pattern jungle-spy established). */
  done: string[];
  doneLower: string[];
  /** Every track's lists, as last left — the live ones are done/doneLower. */
  tracks: Partial<Record<Track, TrackProgress>>;
  setScreen: (s: OceanScreen) => void;
  setCase: (c: LetterCase) => void;
  setStage: (s: Stage) => void;
  setModule: (m: OceanModule) => void;
  setPopMode: (m: PopMode) => void;
  /** Move to the next stage; false when the letter's three stages are done. */
  nextStage: () => boolean;
  markDone: (l: string) => void;
  beginRun: (startAt: string | number, intent: RunIntent) => void;
  jumpTo: (letter: string) => void;
  /** Step to the next letter; false when the run is finished. */
  advance: () => boolean;
  resetProgress: (c?: LetterCase) => void;
}

export const useOceanStore = create<OceanState>()(
  persist(
    (set, get) => ({
      screen: "splash",
      letterCase: "upper",
      currentLetter: "A",
      stage: "build",
      module: "combined",
      popMode: "five",
      run: null,
      done: [],
      doneLower: [],
      tracks: {},
      setScreen: (screen) => set({ screen }),
      setCase: (letterCase) => set({ letterCase }),
      setStage: (stage) => set({ stage }),
      setModule: (module) =>
        set((s) => ({
          module,
          stage: stagesFor(module)[0],
          ...switchTrack(s, { module, popMode: s.popMode }),
        })),
      setPopMode: (popMode) =>
        set((s) => ({ popMode, ...switchTrack(s, { module: s.module, popMode }) })),

      nextStage: () => {
        const active = stagesFor(get().module);
        const i = active.indexOf(get().stage);
        if (i < 0 || i >= active.length - 1) return false;
        set({ stage: active[i + 1] });
        return true;
      },

      beginRun: (startAt, intent) =>
        set((s) => {
          const finished = s.letterCase === "lower" ? s.doneLower : s.done;
          const run = buildRun(ALPHA, startAt, finished, intent);
          return { run, currentLetter: run.queue[0] ?? "A", stage: stagesFor(s.module)[0] };
        }),

      jumpTo: (letter) =>
        set((s) => {
          const finished = s.letterCase === "lower" ? s.doneLower : s.done;
          const run = s.run ? jumpRunTo(s.run, letter) : buildRun(ALPHA, letter, finished, "fresh");
          return { run, currentLetter: letter, stage: stagesFor(s.module)[0] };
        }),

      advance: () => {
        const s = get();
        if (!s.run) return false;
        const { run, isDone } = advanceRun(s.run);
        if (isDone) {
          set({ run });
          return false;
        }
        set({ run, currentLetter: run.queue[run.index], stage: stagesFor(s.module)[0] });
        return true;
      },

      markDone: (l) =>
        set((s) => {
          const key = s.letterCase === "lower" ? "doneLower" : "done";
          const letter = l.toUpperCase();
          if (s[key].includes(letter)) return {};
          return { [key]: [...s[key], letter] } as Partial<OceanState>;
        }),

      resetProgress: (c) =>
        set((s) => {
          const key = (c ?? s.letterCase) === "lower" ? "doneLower" : "done";
          return { [key]: [] } as Partial<OceanState>;
        }),
    }),
    {
      name: "ocean-abc-progress",
      // screen/letter/stage/run are session flow, not progress
      partialize: (s) => ({
        done: s.done,
        doneLower: s.doneLower,
        tracks: { ...s.tracks, [trackOf(s)]: { done: s.done, doneLower: s.doneLower } },
        letterCase: s.letterCase,
        module: s.module,
        popMode: s.popMode,
      }),
      // What comes back is checked field by field. Saves from before tracks
      // carry their one pair of lists over as the saved track's.
      merge: (persisted, current) => {
        const saved = asRecord(persisted);
        const savedModule = oneOf(
          saved?.module,
          ["combined", "build", "pop", "trace"] as const,
          "combined"
        );
        const popMode = oneOf(saved?.popMode, ["five", "unlimited"] as const, "five");
        const savedTracks = asRecord(saved?.tracks);
        const tracks: Partial<Record<Track, TrackProgress>> = {};
        for (const t of TRACKS) {
          const one = asRecord(savedTracks?.[t]);
          if (one)
            tracks[t] = { done: savedLetters(one.done), doneLower: savedLetters(one.doneLower) };
        }
        const live = tracks[trackOf({ module: savedModule, popMode })] ?? {
          done: savedLetters(saved?.done),
          doneLower: savedLetters(saved?.doneLower),
        };
        return {
          ...current,
          letterCase: oneOf(saved?.letterCase, ["upper", "lower"] as const, "upper"),
          module: savedModule,
          stage: stagesFor(savedModule)[0],
          popMode,
          tracks,
          done: live.done,
          doneLower: live.doneLower,
        };
      },
    }
  )
);

/** The progress list for a given case — read this rather than picking a field. */
export function doneFor(state: Pick<OceanState, "done" | "doneLower">, c: LetterCase): string[] {
  return c === "lower" ? state.doneLower : state.done;
}

/** Display form of a canonical letter for the active case. */
export function displayLetter(letter: string, c: LetterCase): string {
  return c === "lower" ? letter.toLowerCase() : letter.toUpperCase();
}

export { ALPHA as OCEAN_ALPHA };
