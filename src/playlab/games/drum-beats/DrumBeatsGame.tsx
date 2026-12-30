"use client";

import type { ComponentType } from "react";
import { Mushi } from "@shared/art/Friend";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import { MODULES, MODULE_IDS, VOICE, type ModuleId } from "@games/drum-beats/constants/rounds";
import { ModuleMini } from "@games/drum-beats/components/BeatMinis";
import { BigRound, LittleRound } from "@games/drum-beats/components/BeatRound";

const useDrumBeatsStore = createModuleStore("drum-beats-progress", MODULE_IDS);

const ROUNDS: Record<ModuleId, ComponentType<RoundProps>> = {
  little: LittleRound,
  big: BigRound,
};

/**
 * DRUM BEATS — adding by doing. Tap the drum the times it asks (blue dots),
 * then "Now … more!" (red dots); the sum fills in with the total.
 *
 * Count & Match's shell, the toddler series' painted park, the portal's
 * Fluent drum and Apple Basket's sum strip. No teacher on the stage: the drum is the game.
 */
export function DrumBeatsGame() {
  const store = useDrumBeatsStore();
  return (
    // `tot-wood`: the toddler series' painted look (white boards and cards)
    <div className="apa-game tot-wood">
      <NgShell
        title="Drum Beats"
        guide={Mushi}
        guided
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
