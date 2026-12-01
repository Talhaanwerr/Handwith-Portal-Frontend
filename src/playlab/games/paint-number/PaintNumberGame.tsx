"use client";

import type { ComponentType } from "react";
import { NgShell } from "@games/number-groups/components/NgShell";
import { createModuleStore } from "@games/number-groups/store/createModuleStore";
import type { RoundProps } from "@games/number-groups/components/roundProps";
import { StudioWorld } from "@games/paint-studio/components/PsWorlds";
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
    <div className="apa-game ps-game">
      <NgShell
        title={TITLE}
        guided
        roundCount={ROUND_TOTAL}
        voice={VOICE}
        store={store}
        modules={MODULES}
        rounds={ROUNDS}
        Mini={PnMini}
        world={<StudioWorld />}
      />
    </div>
  );
}
