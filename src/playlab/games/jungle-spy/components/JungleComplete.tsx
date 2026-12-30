"use client";

import { useEffect } from "react";
import { GameEnd } from "@shared/components/game/GameEnd";
import { JungleBackdrop } from "@games/jungle-spy/components/JungleScreens";
import { JUNGLE_ANIMALS } from "@games/jungle-spy/constants/animals";
import { foundFor, useJungleStore } from "@games/jungle-spy/store/jungleStore";

/**
 * The run is over, in whichever CASE the child was playing: the report comes
 * up over the jungle (GameEnd). A case with all 26 animals found starts over
 * here, so Replay opens a board with nothing ticked. The other case keeps its
 * own progress, and its own ending still to earn.
 */
export function JungleComplete() {
  const letterCase = useJungleStore((s) => s.letterCase);
  // only a full board starts over: a run that ended with letters still open keeps them
  useEffect(() => {
    const state = useJungleStore.getState();
    if (foundFor(state, letterCase).length >= JUNGLE_ANIMALS.length)
      state.resetProgress(letterCase);
  }, [letterCase]);
  return <GameEnd world={<JungleBackdrop />} cheerId="cheer-you-did-it" />;
}
