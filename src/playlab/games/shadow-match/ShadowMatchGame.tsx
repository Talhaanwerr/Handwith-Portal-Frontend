"use client";

import type { ComponentType } from "react";
import { Mushi } from "@shared/art/Friend";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { useShadowMatchStore } from "@games/shadow-match/store/shadowMatchStore";
import { MODULES, VOICE, type ModuleId } from "@games/shadow-match/constants/rounds";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import { ModuleMini } from "@games/shadow-match/components/ShmMinis";
import { FindShadowRound } from "@games/shadow-match/components/FindShadowRound";
import { BigSmallRound } from "@games/shadow-match/components/BigSmallRound";

const ROUNDS: Record<ModuleId, ComponentType<RoundProps>> = {
  find: FindShadowRound,
  size: BigSmallRound,
};

/**
 * SHADOW MATCH MYSTERY — shape matching, then big / small. Two modules
 * of four rounds on Count & Match's shell (`@shared/kits/ng`), in the
 * painted living room: Find the Shadow (drag a picture onto its shadow)
 * and Big or Small (tap the big or the small shadow).
 */
export function ShadowMatchGame() {
  const store = useShadowMatchStore();
  return (
    // `tot-wood`: the toddler series' painted look (white boards and cards)
    <div className="shm-game tot-wood">
      <NgShell
        title="Shadow Match Mystery"
        guide={Mushi}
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
