"use client";

import { NgShell } from "@shared/kits/ng/components/NgShell";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import { LessonWorld } from "@shared/kits/word-lesson/components/LessonWorld";
import { kidGuide } from "@shared/kits/compare/components/KidGuide";
import { LC_ROUNDS } from "@games/look-compare/components/LcRounds";
import { LcMini } from "@games/look-compare/components/LcMini";
import { MODULES, ROUND_TOTAL, STORE_KEY, TITLE, VOICE } from "@games/look-compare/constants/game";
import { PaintedArt } from "@shared/kits/tot-kit/components/TotArt";

const useLookCompareStore = createModuleStore(
  STORE_KEY,
  MODULES.map((m) => m.id),
  ROUND_TOTAL
);

const ZARA = kidGuide("zara");

/**
 * LOOK & COMPARE — Large & Small, Same & Different, Long & Short, with Zara
 * in the guide's corner. Count & Match's shell (guided); each lesson is a
 * Library game of its own through the lesson split.
 */
export function LookCompareGame() {
  const store = useLookCompareStore();
  return (
    <PaintedArt value>
      <div className="cmp-game lkc-game tot-wood">
        <NgShell
          title={TITLE}
          guided
          roundCount={ROUND_TOTAL}
          voice={VOICE}
          store={store}
          modules={MODULES}
          rounds={LC_ROUNDS}
          Mini={LcMini}
          world={<LessonWorld scene="living" />}
          guide={ZARA}
        />
      </div>
    </PaintedArt>
  );
}
