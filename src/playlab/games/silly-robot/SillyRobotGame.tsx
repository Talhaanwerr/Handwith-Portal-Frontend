"use client";

import type { ComponentType } from "react";
import { Mushi } from "@shared/art/Friend";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { useSillyRobotStore } from "@games/silly-robot/store/sillyRobotStore";
import { MODULES, VOICE, type ModuleId } from "@games/silly-robot/constants/rounds";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import { ModuleMini } from "@games/silly-robot/components/SrbMinis";
import { FixRound } from "@games/silly-robot/components/FixRound";
import { PeekRound } from "@games/silly-robot/components/PeekRound";

const ROUNDS: Record<ModuleId, ComponentType<RoundProps>> = {
  fix: FixRound,
  peek: PeekRound,
};

/**
 * FIX THE SILLY ROBOT — subitising 1 to 5 (seeing how many without counting).
 * Two modules of four rounds in the painted workshop: Fix the Robot (give
 * the robot back the part whose dots match its tummy) and Quick Look (the
 * tummy flashes its dots; tap the number). Shell, stage, celebrations, drag
 * and store are Count & Match's, from `@shared/kits/ng`, in its guided
 * layout: what the teacher says is in the top bar, never in a bubble over
 * the dot cards or "Peek again".
 */
export function SillyRobotGame() {
  const store = useSillyRobotStore();
  return (
    // `tot-wood`: the toddler series' painted look (white boards and cards)
    <div className="srb-game tot-wood">
      <NgShell
        title="Fix the Silly Robot"
        guide={Mushi}
        guided
        voice={VOICE}
        store={store}
        modules={MODULES}
        rounds={ROUNDS}
        Mini={ModuleMini}
        world={<TotWorld scene="garage" />}
      />
    </div>
  );
}
