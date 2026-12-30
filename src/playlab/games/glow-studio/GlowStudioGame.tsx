"use client";

import type { ComponentType } from "react";
import { MiniFriend } from "@shared/art/Friend";
import { NgShell } from "@shared/kits/ng/components/NgShell";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";
import type { RoundProps } from "@shared/kits/ng/components/roundProps";
import { NightWorld } from "@shared/kits/paint-studio/components/PsWorlds";
import { TraceRound } from "@games/glow-studio/components/TraceRound";
import { MirrorRound } from "@games/glow-studio/components/MirrorRound";
import { StampRound } from "@games/glow-studio/components/StampRound";
import { GsMini } from "@games/glow-studio/components/GsMini";
import {
  MODULES,
  ROUND_TOTAL,
  STORE_KEY,
  TITLE,
  VOICE,
  type GsModule,
} from "@games/glow-studio/constants/game";

const useGlowStudioStore = createModuleStore(
  STORE_KEY,
  MODULES.map((m) => m.id),
  ROUND_TOTAL
);

const ROUNDS: Record<GsModule, ComponentType<RoundProps>> = {
  trace: TraceRound,
  mirror: MirrorRound,
  stamp: StampRound,
};

/**
 * GLOW STUDIO — neon painting under the night sky: trace a dotted shape,
 * draw mirrored patterns, stamp the night. Count & Match's shell (guided);
 * each lesson is a Library game of its own through the lesson split.
 */
export function GlowStudioGame() {
  const store = useGlowStudioStore();
  return (
    // `tot-wood`: the toddler series' painted look (white boards and cards)
    <div className="apa-game ps-game gs-game tot-wood">
      <NgShell
        title={TITLE}
        guide={MiniFriend}
        guided
        roundCount={ROUND_TOTAL}
        voice={VOICE}
        store={store}
        modules={MODULES}
        rounds={ROUNDS}
        Mini={GsMini}
        world={<NightWorld />}
      />
    </div>
  );
}
