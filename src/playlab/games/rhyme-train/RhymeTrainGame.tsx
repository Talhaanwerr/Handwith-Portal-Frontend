"use client";

import type { ComponentType } from "react";
import { YayaFriend } from "@shared/art/Friend";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import {
  MODULES,
  MODULE_IDS,
  TRAIN_ROUNDS,
  VOICE,
  type ModuleId,
} from "@games/rhyme-train/constants/rounds";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import { ModuleMini } from "@games/rhyme-train/components/RtrMini";
import { TrainRound } from "@games/rhyme-train/components/TrainRound";

const useRhymeTrainStore = createModuleStore("rhyme-train-progress", MODULE_IDS, TRAIN_ROUNDS);

const ROUNDS: Record<ModuleId, ComponentType<RoundProps>> = {
  train: TrainRound,
};

/**
 * RHYME TRAIN STATION — sort a platform of passengers onto the train by
 * rhyme: each rides in the carriage whose door picture rhymes with the card
 * they hold. Everyone aboard, the train toots away and the next pulls in.
 * Count & Match's shell in its guided layout, one module.
 */
export function RhymeTrainGame() {
  const store = useRhymeTrainStore();
  return (
    // `tot-wood`: the toddler series' painted look (white boards and cards)
    <div className="apa-game tot-wood">
      <NgShell
        title="Rhyme Train Station"
        guide={YayaFriend}
        guided
        single
        roundCount={TRAIN_ROUNDS}
        breakEvery={2}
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
