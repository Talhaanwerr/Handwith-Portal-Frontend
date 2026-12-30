"use client";

import { MiniFriend } from "@shared/art/Friend";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import { CampWorld } from "@shared/kits/paint-studio/components/PsWorlds";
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
    // `tot-wood`: the toddler series' painted look (white boards and cards)
    <div className="apa-game ps-game tot-wood">
      <NgShell
        title={TITLE}
        guide={MiniFriend}
        guided
        roundCount={ROUND_TOTAL}
        voice={VOICE}
        store={store}
        modules={MODULES}
        rounds={FILL_ROUNDS}
        Mini={MfMini}
        world={<CampWorld />}
      />
    </div>
  );
}
