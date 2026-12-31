"use client";

import type { ComponentType } from "react";
import { MiniFriend } from "@shared/art/Friend";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { CampWorld } from "@shared/kits/paint-studio/components/PsWorlds";
import { NumberRoundOf } from "@games/paint-number/components/NumberRound";
import { MosaicRound } from "@games/paint-number/components/MosaicRound";
import { PnMini } from "@games/paint-number/components/PnMini";
import {
  MODULES,
  ROUND_TOTAL,
  STORE_KEY,
  TITLE,
  VOICE,
  type PnModule,
} from "@games/paint-number/constants/game";

const usePaintNumberStore = createModuleStore(
  STORE_KEY,
  MODULES.map((m) => m.id),
  ROUND_TOTAL
);

function DotsRound(props: RoundProps) {
  return <NumberRoundOf {...props} module="dots" />;
}
function NumbersRound(props: RoundProps) {
  return <NumberRoundOf {...props} module="numbers" />;
}

const ROUNDS: Record<PnModule, ComponentType<RoundProps>> = {
  dots: DotsRound,
  numbers: NumbersRound,
  mosaic: MosaicRound,
};

/**
 * PAINT BY NUMBER — match the dot, find the number, uncover the hidden
 * picture. Count & Match's shell (guided); each lesson is a Library game of
 * its own through the lesson split.
 */
export function PaintNumberGame() {
  const store = usePaintNumberStore();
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
        rounds={ROUNDS}
        Mini={PnMini}
        world={<CampWorld />}
      />
    </div>
  );
}
