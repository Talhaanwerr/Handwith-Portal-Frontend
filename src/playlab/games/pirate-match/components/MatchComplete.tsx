"use client";

import { useEffect } from "react";
import { GameEnd } from "@shared/components/game/GameEnd";
import { PirateWorld } from "@shared/worlds/pirate/PirateWorld";
import { ALPHA } from "@games/pirate-match/constants/rounds";
import { doneFor, useMatchStore } from "@games/pirate-match/store/matchStore";

/**
 * The run is over, in whichever CASE the child was playing: the report comes
 * up over the pirate sea (GameEnd). A case with all 26 letters matched to
 * their treasures starts over here, so Replay opens a fresh voyage; the other
 * case keeps its own progress.
 */
export function MatchComplete() {
  const letterCase = useMatchStore((s) => s.letterCase);
  // only a full board starts over: a run that ended with letters still open keeps them
  useEffect(() => {
    const state = useMatchStore.getState();
    if (doneFor(state, letterCase).length >= ALPHA.length) state.resetProgress(letterCase);
  }, [letterCase]);
  return (
    <GameEnd
      // the sky behind the sea is this screen's own colour
      world={
        <div className="pm-screen pp-world absolute inset-0">
          <PirateWorld />
        </div>
      }
      cheerId="cheer-you-did-it"
    />
  );
}
