"use client";

import { NgShell } from "@shared/kits/ng/components/NgShell";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import { LessonWorld } from "@shared/kits/word-lesson/components/LessonWorld";
import { kidGuide } from "@shared/kits/compare/components/KidGuide";
import { SS_ROUNDS } from "@games/sort-spot/components/SsRounds";
import { SsMini } from "@games/sort-spot/components/SsMini";
import { MODULES, ROUND_TOTAL, STORE_KEY, TITLE, VOICE } from "@games/sort-spot/constants/game";
import { PaintedArt } from "@shared/kits/tot-kit/components/TotArt";

const useSortSpotStore = createModuleStore(
  STORE_KEY,
  MODULES.map((m) => m.id),
  ROUND_TOTAL
);

const MEI = kidGuide("mei");

/**
 * SORT & SPOT — Sort by Kind, Sort by Type, Sort by Colour and Which One
 * Doesn't Belong?, with Mei in the guide's corner. Count & Match's shell
 * (guided); each lesson is a Library game of its own through the lesson split.
 */
export function SortSpotGame() {
  const store = useSortSpotStore();
  return (
    <PaintedArt value>
      <div className="cmp-game ssp-game tot-wood">
        <NgShell
          title={TITLE}
          guided
          roundCount={ROUND_TOTAL}
          voice={VOICE}
          store={store}
          modules={MODULES}
          rounds={SS_ROUNDS}
          Mini={SsMini}
          world={<LessonWorld scene="living" />}
          guide={MEI}
        />
      </div>
    </PaintedArt>
  );
}
