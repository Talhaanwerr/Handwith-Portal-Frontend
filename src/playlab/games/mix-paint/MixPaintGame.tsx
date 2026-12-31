"use client";

import { MiniFriend } from "@shared/art/Friend";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import { HallWorld } from "@shared/kits/paint-studio/components/PsWorlds";
import { MIX_ROUNDS } from "@games/mix-paint/components/MixRound";
import { MxMini } from "@games/mix-paint/components/MxMini";
import { MODULES, ROUND_TOTAL, STORE_KEY, TITLE, VOICE } from "@games/mix-paint/constants/game";

const useMixPaintStore = createModuleStore(
  STORE_KEY,
  MODULES.map((m) => m.id),
  ROUND_TOTAL
);

/**
 * MIX & PAINT — dab two paints on a palette, swirl them into a new colour,
 * then paint with it. Count & Match's shell (guided); each lesson is a Library
 * game of its own through the lesson split.
 */
export function MixPaintGame() {
  const store = useMixPaintStore();
  return (
    // `tot-wood`: the toddler series' painted look (white boards and cards)
    <div className="apa-game ps-game mx-game tot-wood">
      <NgShell
        title={TITLE}
        guide={MiniFriend}
        guided
        roundCount={ROUND_TOTAL}
        voice={VOICE}
        store={store}
        modules={MODULES}
        rounds={MIX_ROUNDS}
        Mini={MxMini}
        world={<HallWorld />}
      />
    </div>
  );
}
