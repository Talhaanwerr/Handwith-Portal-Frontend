"use client";

import { MiniFriend } from "@shared/art/Friend";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import { HallWorld } from "@shared/kits/paint-studio/components/PsWorlds";
import { STROKE_ROUNDS } from "@games/brush-strokes/components/StrokeRound";
import { BsMini } from "@games/brush-strokes/components/BsMini";
import { MODULES, ROUND_TOTAL, STORE_KEY, TITLE, VOICE } from "@games/brush-strokes/constants/game";

const useBrushStrokesStore = createModuleStore(
  STORE_KEY,
  MODULES.map((m) => m.id),
  ROUND_TOTAL
);

/**
 * BRUSH STROKES — paint lines, curves, zigzags and circles along the dots to
 * finish a picture. Count & Match's shell (guided); each lesson is a Library
 * game of its own through the lesson split.
 */
export function BrushStrokesGame() {
  const store = useBrushStrokesStore();
  return (
    // `tot-wood`: the toddler series' painted look (white boards and cards)
    <div className="apa-game ps-game bs-game tot-wood">
      <NgShell
        title={TITLE}
        guide={MiniFriend}
        guided
        roundCount={ROUND_TOTAL}
        voice={VOICE}
        store={store}
        modules={MODULES}
        rounds={STROKE_ROUNDS}
        Mini={BsMini}
        world={<HallWorld />}
      />
    </div>
  );
}
