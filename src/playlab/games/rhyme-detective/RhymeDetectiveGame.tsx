"use client";

import type { ComponentType } from "react";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import {
  DETECTIVE_ROUNDS,
  MODULES,
  MODULE_IDS,
  VOICE,
  type ModuleId,
} from "@games/rhyme-detective/constants/rounds";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import { ModuleMini } from "@games/rhyme-detective/components/RdtMini";
import { FindRound } from "@games/rhyme-detective/components/FindRound";

const useRhymeDetectiveStore = createModuleStore(
  "rhyme-detective-progress",
  MODULE_IDS,
  DETECTIVE_ROUNDS
);

const ROUNDS: Record<ModuleId, ComponentType<RoundProps>> = {
  find: FindRound,
};

/**
 * RHYME DETECTIVE — search a cosy room for the thing that rhymes. The case
 * file shows a picture, the detective's glass names everything in the room,
 * and the child taps the rhyme hiding on a shelf, the bed or the floor.
 *
 * Count & Match's shell in its guided layout, one module, Apple Basket's
 * wrapper (no teacher: the room is the game). The rooms are the painted
 * living room and kitchen.
 */
export function RhymeDetectiveGame() {
  const store = useRhymeDetectiveStore();
  return (
    // `tot-wood`: the toddler series' painted look (white boards and cards)
    <div className="apa-game tot-wood">
      <NgShell
        title="Rhyme Detective"
        guided
        single
        roundCount={DETECTIVE_ROUNDS}
        breakEvery={3}
        voice={VOICE}
        store={store}
        modules={MODULES}
        rounds={ROUNDS}
        Mini={ModuleMini}
        world={<TotWorld scene="living" />}
      />
    </div>
  );
}
