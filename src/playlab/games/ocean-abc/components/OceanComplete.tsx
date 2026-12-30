"use client";

import { useEffect } from "react";
import { GameEnd } from "@shared/components/game/GameEnd";
import { OceanWorld } from "@games/ocean-abc/components/OceanScreens";
import { OCEAN_ALPHA, doneFor, useOceanStore } from "@games/ocean-abc/store/oceanStore";

/**
 * The run is over, in whichever CASE the child was playing: the report comes
 * up over the sea (GameEnd). A case with all 26 letters done starts over here,
 * on this module's track only, so Replay opens a board with nothing ticked;
 * the other case keeps its own progress.
 */
export function OceanComplete() {
  const letterCase = useOceanStore((s) => s.letterCase);
  // only a full board starts over: a run that ended with letters still open keeps them
  useEffect(() => {
    const state = useOceanStore.getState();
    if (doneFor(state, letterCase).length >= OCEAN_ALPHA.length) state.resetProgress(letterCase);
  }, [letterCase]);
  return <GameEnd world={<OceanWorld />} cheerId="cheer-you-did-it" />;
}
