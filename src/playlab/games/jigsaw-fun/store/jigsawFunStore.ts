"use client";

import { createPuzzleStore } from "@shared/kits/puzzles/store/puzzleStore";
import { MODULE_IDS, starsFor, type ModuleId } from "@shared/kits/puzzles/constants/jigsaw";

/** Saved under the same name as before levels: an old run through 4 → 6 → 9
 *  played every cut, so its stars carry to all three levels. */
export const useJigsawFunStore = createPuzzleStore<ModuleId>({
  name: "jigsaw-fun-progress",
  modules: MODULE_IDS,
  starsFor,
  legacy: ["easy", "medium", "hard"],
});
