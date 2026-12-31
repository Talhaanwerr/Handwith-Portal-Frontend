"use client";

import { MiniFriend } from "@shared/art/Friend";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import { HallWorld } from "@shared/kits/paint-studio/components/PsWorlds";
import { BRUSH_ROUNDS } from "@games/brush-painter/components/BrushRound";
import { BpMini } from "@games/brush-painter/components/BpMini";
import { MODULES, ROUND_TOTAL, STORE_KEY, TITLE, VOICE } from "@games/brush-painter/constants/game";

const useBrushPainterStore = createModuleStore(
  STORE_KEY,
  MODULES.map((m) => m.id),
  ROUND_TOTAL
);

/**
 * BRUSH PAINTER — dip a real brush and paint the animal stroke by stroke.
 * Count & Match's shell (guided); each lesson is a Library game of its own
 * through the lesson split.
 */
export function BrushPainterGame() {
  const store = useBrushPainterStore();
  return (
    // `tot-wood`: the toddler series' painted look (white boards and cards)
    <div className="apa-game ps-game bp-game tot-wood">
      <NgShell
        title={TITLE}
        guide={MiniFriend}
        guided
        roundCount={ROUND_TOTAL}
        voice={VOICE}
        store={store}
        modules={MODULES}
        rounds={BRUSH_ROUNDS}
        Mini={BpMini}
        world={<HallWorld />}
      />
    </div>
  );
}
