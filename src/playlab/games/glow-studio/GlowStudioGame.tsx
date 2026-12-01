"use client";

import type { ComponentType } from "react";
import { NgShell } from "@games/number-groups/components/NgShell";
import { createModuleStore } from "@games/number-groups/store/createModuleStore";
import type { RoundProps } from "@games/number-groups/components/roundProps";
import { NightWorld } from "@games/paint-studio/components/PsWorlds";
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
    <div className="apa-game ps-game gs-game">
      <NgShell
        title={TITLE}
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
