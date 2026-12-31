"use client";

import type { ComponentType } from "react";
import { YayaFriend } from "@shared/art/Friend";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { RHYME_ROUNDS, MODULES, MODULE_IDS, VOICE, type ModuleId } from "@shared/art/rhyme/rounds";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import { ModuleMini } from "@games/rhyme-or-not/components/RynMini";
import { YesNoRound } from "@games/rhyme-or-not/components/YesNoRound";

const useRhymeOrNotStore = createModuleStore("rhyme-or-not-progress", MODULE_IDS, RHYME_ROUNDS);

const ROUNDS: Record<ModuleId, ComponentType<RoundProps>> = {
  rhyme: YesNoRound,
};

/**
 * RHYME TIME: YES OR NO? — the first rung of hearing rhyme. Two pictures
 * come on the sunny stage one after the other, each word said; the child
 * answers "Do they rhyme?" with a big thumbs-up or thumbs-down.
 *
 * Count & Match's shell in its guided layout, one module (one activity, one
 * game), Apple Basket's wrapper (no teacher: the stage is the game), on the
 * painted park.
 */
export function RhymeOrNotGame() {
  const store = useRhymeOrNotStore();
  return (
    // `tot-wood`: the toddler series' painted look (white boards and cards)
    <div className="apa-game tot-wood">
      <NgShell
        title="Rhyme Time"
        guide={YayaFriend}
        guided
        single
        roundCount={RHYME_ROUNDS}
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
