"use client";

import type { ComponentType } from "react";
import { CandyDefs } from "@shared/art/candy/CandyDefs";
import { Mushi } from "@shared/art/Friend";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import { useAnimalRepairStore } from "@games/animal-repair/store/animalRepairStore";
import { MODULES, VOICE, type ModuleId } from "@games/animal-repair/constants/rounds";
import { ModuleMini } from "@games/animal-repair/components/ArpMinis";
import { MissingRound, SillyRound } from "@games/animal-repair/components/RepairRound";

const ROUNDS: Record<ModuleId, ComponentType<RoundProps>> = {
  missing: MissingRound,
  silly: SillyRound,
};

/**
 * SILLY ANIMAL REPAIR SHOP — soft toys come to the bench to be mended. Two
 * modules of four rounds in the painted farmyard (with a workbench and a
 * tool rack): What's Missing? (drag the lost part back on)
 * and Silly Mix-up (tap the other toy's part off, then drag the right one
 * on). Shell, stage, celebrations and store are Count & Match's, from
 * `@shared/kits/ng`; the toys are drawn in Candy ABC's style, so its
 * gradients are mounted once here.
 */
export function AnimalRepairGame() {
  const store = useAnimalRepairStore();
  return (
    // `tot-wood`: the toddler series' painted look (white boards and cards)
    <div className="arp-game tot-wood">
      <NgShell
        title="Silly Animal Repair Shop"
        guide={Mushi}
        voice={VOICE}
        store={store}
        modules={MODULES}
        rounds={ROUNDS}
        Mini={ModuleMini}
        world={<TotWorld scene="barn" />}
      >
        <CandyDefs />
      </NgShell>
    </div>
  );
}
