"use client";

import type { ComponentType } from "react";
import { Mushi } from "@shared/art/Friend";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import { PlayroomWorld } from "@shared/worlds/NgWorlds";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { useSockCaseStore } from "@games/sock-case/store/sockCaseStore";
import { MODULES, VOICE, type ModuleId } from "@games/sock-case/constants/rounds";
import { ModuleMini } from "@games/sock-case/components/SkcMinis";
import { PairRound } from "@games/sock-case/components/PairRound";
import { OddRound } from "@games/sock-case/components/OddRound";

const ROUNDS: Record<ModuleId, ComponentType<RoundProps>> = {
  pair: PairRound,
  odd: OddRound,
};

/**
 * THE MISSING SOCK CASE — matching pairs and the odd one out, as a gentle
 * detective story. Two modules of four rounds in the painted living room, with
 * a washing line and a laundry basket: Find the Pair (drag the matching sock
 * onto the empty peg) and The Odd Sock (tap the sock with no partner; the
 * magnifying glass solves the case and the pairs are counted). Shell, chrome,
 * celebrations and store are Count & Match's (`@shared/kits/ng`); only
 * the socks, the peg, the basket and the glass are drawn here. Guided layout:
 * every screen centred, the line being said in the thin bar at the top, the
 * teaching hand showing the move by itself on the first round.
 */
export function SockCaseGame() {
  const store = useSockCaseStore();
  return (
    // `tot-wood`: the toddler series' painted look (white boards and cards)
    <div className="skc-game tot-wood">
      <NgShell
        title="The Missing Sock Case"
        guide={Mushi}
        guided
        voice={VOICE}
        store={store}
        modules={MODULES}
        rounds={ROUNDS}
        Mini={ModuleMini}
        world={
          <div className="skc-world" aria-hidden="true">
            <PlayroomWorld />
          </div>
        }
      />
    </div>
  );
}
