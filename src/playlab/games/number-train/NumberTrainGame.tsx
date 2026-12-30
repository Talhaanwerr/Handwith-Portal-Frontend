"use client";

import type { ComponentType } from "react";
import { Mushi } from "@shared/art/Friend";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { useNumberTrainStore } from "@games/number-train/store/numberTrainStore";
import { MODULES, VOICE, type ModuleId } from "@games/number-train/constants/rounds";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import { ModuleMini } from "@games/number-train/components/TrainArt";
import { BuildRound } from "@games/number-train/components/BuildRound";
import { MissingRound } from "@games/number-train/components/MissingRound";

const ROUNDS: Record<ModuleId, ComponentType<RoundProps>> = {
  build: BuildRound,
  missing: MissingRound,
};

/**
 * NUMBER TRAIN — number order 1 to 5 on a train at the station. Two modules:
 * Build the Train (drag the carriages on in order) and Missing Carriage (fill
 * the one gap). Shell, stage, celebrations and store come from
 * `@shared/kits/ng`, like Number Hunt.
 */
export function NumberTrainGame() {
  const store = useNumberTrainStore();
  return (
    // `ntr-game` hides the shared teacher and gives the board his room back;
    // `tot-wood`: the toddler series' painted look (white boards and cards)
    <div className="ntr-game tot-wood">
      <NgShell
        title="Number Train"
        guide={Mushi}
        voice={VOICE}
        store={store}
        modules={MODULES}
        rounds={ROUNDS}
        Mini={ModuleMini}
        world={<TotWorld scene="station" />}
      />
    </div>
  );
}
