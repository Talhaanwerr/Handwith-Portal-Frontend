"use client";

import { useEffect, type ReactNode } from "react";
import { cheerFor } from "@shared/audio/cheers";
import { GameEnd } from "@shared/components/game/GameEnd";
import { starsFor } from "@shared/kits/ng/constants/kit";

/**
 * A finished module: its best stars (from how few misses the run took) are
 * kept, then the shared `GameEnd` over the game's own world, with a cheer and
 * the game's own line.
 */
export function NgComplete<Id extends string>({
  module,
  world,
  cheerSeed,
  doneClip,
  misses,
  onRecord,
}: {
  module: Id;
  world: ReactNode;
  cheerSeed: number;
  /** The game's own line, said after the cheer. */
  doneClip: string;
  misses: number;
  onRecord: (m: Id, stars: number) => void;
}) {
  const stars = starsFor(misses);

  useEffect(() => {
    onRecord(module, stars);
  }, [module, stars, onRecord]);

  return <GameEnd world={world} stars={stars} cheerId={cheerFor(cheerSeed)} thenId={doneClip} />;
}
