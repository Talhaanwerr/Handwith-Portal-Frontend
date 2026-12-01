"use client";

import { NgShell } from "@games/number-groups/components/NgShell";
import { createModuleStore } from "@games/number-groups/store/createModuleStore";
import { StudioWorld } from "@games/paint-studio/components/PsWorlds";
import { FILL_ROUNDS } from "@games/magic-fill/components/FillRound";
import { MfMini } from "@games/magic-fill/components/MfMini";
import { MODULES, ROUND_TOTAL, STORE_KEY, TITLE, VOICE } from "@games/magic-fill/constants/game";

const useMagicFillStore = createModuleStore(
  STORE_KEY,
  MODULES.map((m) => m.id),
  ROUND_TOTAL
);

/**
 * MAGIC FILL — pick a paint pot, tap a part of the animal, and the paint
 * spreads out from your finger. Count & Match's shell (guided); each lesson
 * (Colour Splash, Patterns & Glitter, Bring It Alive) is a Library game of
 * its own through the lesson split.
 */
export function MagicFillGame() {
  const store = useMagicFillStore();
  return (
    <div className="apa-game ps-game">
      <NgShell
        title={TITLE}
        guided
        roundCount={ROUND_TOTAL}
        voice={VOICE}
        store={store}
        modules={MODULES}
        rounds={FILL_ROUNDS}
        Mini={MfMini}
        world={<StudioWorld />}
      />
    </div>
  );
}
