"use client";

import type { ComponentType } from "react";
import { Mushi } from "@shared/art/Friend";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import { MODULES, MODULE_IDS, VOICE, type ModuleId } from "@games/burj-towers/constants/rounds";
import { ModuleMini } from "@games/burj-towers/components/TowerMinis";
import { TallShortRound } from "@games/burj-towers/components/TallShortRound";
import { OrderRound } from "@games/burj-towers/components/OrderRound";

const useTallestTowerStore = createModuleStore("burj-towers-progress", MODULE_IDS);

const ROUNDS: Record<ModuleId, ComponentType<RoundProps>> = {
  tallshort: TallShortRound,
  order: OrderRound,
};

/**
 * TALLEST TOWER — a size game (tall and short, putting in order) with Burj
 * Khalifa towers in Dubai, all drag and drop. Tall or Short?: two towers,
 * "Which tower is taller?" / "…shorter?" — drag the gold star onto it. Line
 * Them Up: three towers, dragged short to tall onto a stand, copying the
 * little polaroid in the corner. No numbers anywhere: the heights are only
 * drawn.
 *
 * Count & Match's shell (title screen, How to Play, rounds, star card), in
 * the painted Dubai plaza; the towers are Burj Khalifa's art (BurjTower), reused
 * as they are. No teacher on the stage: the towers are the game.
 * Guided: every screen centred, the line in the thin bar at the top, and the
 * teaching hand showing each drag by itself on the first round.
 */
export function TallestTowerGame() {
  const store = useTallestTowerStore();
  return (
    // `tot-wood`: the toddler series' painted look (white boards and cards)
    <div className="apa-game tot-wood">
      <NgShell
        title="Tallest Tower"
        guide={Mushi}
        guided
        voice={VOICE}
        store={store}
        modules={MODULES}
        rounds={ROUNDS}
        Mini={ModuleMini}
        world={<TotWorld scene="dubai" />}
      />
    </div>
  );
}
