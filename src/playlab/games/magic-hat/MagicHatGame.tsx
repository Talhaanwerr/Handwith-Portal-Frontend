"use client";

import type { ComponentType } from "react";
import { YayaFriend } from "@shared/art/Friend";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import {
  HAT_ROUNDS,
  MODULES,
  MODULE_IDS,
  VOICE,
  type ModuleId,
} from "@games/magic-hat/constants/rounds";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import { ModuleMini } from "@games/magic-hat/components/MhtMini";
import { SwapRound } from "@games/magic-hat/components/SwapRound";

const useMagicHatStore = createModuleStore("magic-hat-progress", MODULE_IDS, HAT_ROUNDS);

const ROUNDS: Record<ModuleId, ComponentType<RoundProps>> = {
  swap: SwapRound,
};

/**
 * MAGIC HAT SWAP — rhyme by changing the first sound: drag a letter block
 * into the wizard's hat and the word on the card turns into its rhyme (cat →
 * hat → rat). Count & Match's shell in its guided layout, one module, six
 * word families.
 */
export function MagicHatGame() {
  const store = useMagicHatStore();
  return (
    // `tot-wood`: the toddler series' painted look (white boards and cards)
    <div className="apa-game tot-wood">
      <NgShell
        title="Magic Hat Swap"
        guide={YayaFriend}
        guided
        single
        roundCount={HAT_ROUNDS}
        breakEvery={3}
        voice={VOICE}
        store={store}
        modules={MODULES}
        rounds={ROUNDS}
        Mini={ModuleMini}
        world={<TotWorld scene="party" />}
      />
    </div>
  );
}
