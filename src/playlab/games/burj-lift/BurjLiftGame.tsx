"use client";

import type { ComponentType } from "react";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import { MODULES, MODULE_IDS, VOICE, type ModuleId } from "@games/burj-lift/constants/rounds";
import { ModuleMini } from "@games/burj-lift/components/LiftMinis";
import { MatchRound, UpDownRound } from "@games/burj-lift/components/LiftRound";

const useBurjLiftStore = createModuleStore("burj-lift-progress", MODULE_IDS);

const ROUNDS: Record<ModuleId, ComponentType<RoundProps>> = {
  updown: UpDownRound,
  match: MatchRound,
};

/**
 * BURJ LIFT — a thinking game with the glass lift that runs up the outside
 * of the Burj Khalifa. A girl and a boy take turns, three rides a round: drag
 * the child into the open lift, press up once for every floor until it stops
 * at theirs (Up or Down?: the picture and number in their bubble; Colour
 * Floors: the colour of their balloon), then press down to bring the empty
 * lift back for the next one.
 *
 * Count & Match's shell in its guided layout (centred, the guide bar on top,
 * the hand showing each move by itself in the first round), in the painted
 * Dubai plaza; the tower is Burj Khalifa's art, reused as it is.
 */
export function BurjLiftGame() {
  const store = useBurjLiftStore();
  return (
    // `tot-wood`: the toddler series' painted look (white boards and cards)
    <div className="apa-game tot-wood">
      <NgShell
        title="Burj Lift"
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
