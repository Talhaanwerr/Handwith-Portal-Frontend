"use client";

import type { ComponentType } from "react";
import { YayaFriend } from "@shared/art/Friend";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import {
  HOUSE_ROUNDS,
  MODULES,
  MODULE_IDS,
  VOICE,
  type ModuleId,
} from "@games/rhyme-families/constants/rounds";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import { ModuleMini } from "@games/rhyme-families/components/RyhMini";
import { HousesRound } from "@games/rhyme-families/components/HousesRound";

const useRhymeFamiliesStore = createModuleStore(
  "rhyme-families-progress",
  MODULE_IDS,
  HOUSE_ROUNDS
);

const ROUNDS: Record<ModuleId, ComponentType<RoundProps>> = {
  houses: HousesRound,
};

/**
 * RHYME HOUSES — the third rung of hearing rhyme: word families. Each house
 * holds one family (the cat house: hat, rat); the child takes each picture
 * that comes up the path to the house it rhymes with. Rhyme Time's words and
 * pictures, Count & Match's shell in its guided layout, one module, on the
 * painted park.
 */
export function RhymeFamiliesGame() {
  const store = useRhymeFamiliesStore();
  return (
    // `tot-wood`: the toddler series' painted look (white boards and cards)
    <div className="apa-game ryh-game tot-wood">
      <NgShell
        title="Rhyme Houses"
        guide={YayaFriend}
        guided
        single
        roundCount={HOUSE_ROUNDS}
        breakEvery={1}
        voice={VOICE}
        store={store}
        modules={MODULES}
        rounds={ROUNDS}
        Mini={ModuleMini}
        world={<TotWorld scene="park" />}
      />
    </div>
  );
}
