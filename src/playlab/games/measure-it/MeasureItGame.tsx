"use client";

import { NgShell } from "@shared/kits/ng/components/NgShell";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import { LessonWorld } from "@shared/kits/word-lesson/components/LessonWorld";
import { kidGuide } from "@shared/kits/compare/components/KidGuide";
import { MI_ROUNDS } from "@games/measure-it/components/MiRounds";
import { MiMini } from "@games/measure-it/components/MiMini";
import { MODULES, ROUND_TOTAL, STORE_KEY, TITLE, VOICE } from "@games/measure-it/constants/game";
import { PaintedArt } from "@shared/kits/tot-kit/components/TotArt";

const useMeasureItStore = createModuleStore(
  STORE_KEY,
  MODULES.map((m) => m.id),
  ROUND_TOTAL
);

const AYAAN = kidGuide("ayaan");

/**
 * MEASURE IT! — Tall & Short, Heavy & Light, Measure with Blocks and
 * Measuring Tools, with Ayaan in the guide's corner. Count & Match's shell
 * (guided); each lesson is a Library game of its own through the lesson split.
 */
export function MeasureItGame() {
  const store = useMeasureItStore();
  return (
    <PaintedArt value>
      <div className="cmp-game msr-game tot-wood">
        <NgShell
          title={TITLE}
          guided
          roundCount={ROUND_TOTAL}
          voice={VOICE}
          store={store}
          modules={MODULES}
          rounds={MI_ROUNDS}
          Mini={MiMini}
          world={<LessonWorld scene="park" />}
          guide={AYAAN}
        />
      </div>
    </PaintedArt>
  );
}
