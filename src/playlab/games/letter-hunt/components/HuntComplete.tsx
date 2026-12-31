"use client";

import { useEffect } from "react";
import { GameEnd } from "@shared/components/game/GameEnd";
import { LETTERS } from "@games/letter-hunt/components/HuntScreens";
import { completedFor, useHuntStore } from "@games/letter-hunt/store/huntStore";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";

/**
 * The run is over, in whichever CASE the child was playing: the report comes
 * up over the park (GameEnd). A case with every letter hunted down starts over
 * here, so Replay opens a board with nothing ticked; the other case keeps its
 * own progress.
 */
export function HuntComplete() {
  const letterCase = useHuntStore((s) => s.letterCase);
  // only a full board starts over: a run that ended with letters still open keeps them
  useEffect(() => {
    const state = useHuntStore.getState();
    if (completedFor(state, letterCase).length >= LETTERS.length) state.resetProgress(letterCase);
  }, [letterCase]);
  return <GameEnd world={<TotWorld scene="park" />} cheerId="cheer-amazing" />;
}
