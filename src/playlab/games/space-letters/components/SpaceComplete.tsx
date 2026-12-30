"use client";

import { useEffect } from "react";
import { GameEnd } from "@shared/components/game/GameEnd";
import { SpaceBackdrop } from "@games/space-letters/components/SpaceScreens";
import { SPACE_ALPHA, builtFor, useSpaceStore } from "@games/space-letters/store/spaceStore";

/**
 * The run is over, in whichever CASE the child was playing: the report comes
 * up over the night sky (GameEnd). A case with all 26 letters built starts
 * over here, so Replay opens a board with nothing built; the other case keeps
 * its own progress.
 */
export function SpaceComplete() {
  const letterCase = useSpaceStore((s) => s.letterCase);
  // only a full board starts over: a run that ended with letters still open keeps them
  useEffect(() => {
    const state = useSpaceStore.getState();
    if (builtFor(state, letterCase).length >= SPACE_ALPHA.length) state.resetProgress(letterCase);
  }, [letterCase]);
  return <GameEnd world={<SpaceBackdrop />} cheerId="cheer-you-did-it" />;
}
