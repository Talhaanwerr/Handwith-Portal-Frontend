"use client";

import type { ComponentType } from "react";
import { YayaFriend } from "@shared/art/Friend";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import {
  MATCH_ROUNDS,
  MODULES,
  MODULE_IDS,
  VOICE,
  type ModuleId,
} from "@games/rhyme-match/constants/rounds";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import { ModuleMini } from "@games/rhyme-match/components/RymMini";
import { MatchRound } from "@games/rhyme-match/components/MatchRound";

const useRhymeMatchStore = createModuleStore("rhyme-match-progress", MODULE_IDS, MATCH_ROUNDS);

const ROUNDS: Record<ModuleId, ComponentType<RoundProps>> = {
  match: MatchRound,
};

/**
 * RHYME MATCH — the second rung of hearing rhyme: given a word, find the one
 * that rhymes, and drag it onto the pad beside it. Rhyme Time's words and
 * pictures, Count & Match's shell in its guided layout, one module, on the
 * painted garden.
 */
export function RhymeMatchGame() {
  const store = useRhymeMatchStore();
  return (
    // `tot-wood`: the toddler series' painted look (white boards and cards)
    <div className="apa-game tot-wood">
      <NgShell
        title="Rhyme Match"
        guide={YayaFriend}
        guided
        single
        roundCount={MATCH_ROUNDS}
        breakEvery={1}
        voice={VOICE}
        store={store}
        modules={MODULES}
        rounds={ROUNDS}
        Mini={ModuleMini}
        world={<TotWorld scene="garden" />}
      />
    </div>
  );
}
