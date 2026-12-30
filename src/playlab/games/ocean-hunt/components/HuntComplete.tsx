"use client";

import { useEffect } from "react";
import { GameEnd } from "@shared/components/game/GameEnd";
import { HuntWorld } from "@games/ocean-hunt/components/HuntScreens";
import { ALPHA } from "@games/ocean-hunt/constants/sequence";
import { doneFor, useHuntStore } from "@games/ocean-hunt/store/huntStore";

/**
 * The run is over, in whichever CASE the child was playing: the report comes
 * up over the sea (GameEnd). A case with every missing letter found starts
 * over here, so Replay opens a fresh hunt; the other case keeps its own
 * progress.
 */
export function HuntComplete() {
  const letterCase = useHuntStore((s) => s.letterCase);
  // only a full board starts over: a run that ended with letters still open keeps them
  useEffect(() => {
    const state = useHuntStore.getState();
    if (doneFor(state, letterCase).length >= ALPHA.length) state.resetProgress(letterCase);
  }, [letterCase]);
  return <GameEnd world={<HuntWorld />} cheerId="cheer-you-did-it" />;
}
