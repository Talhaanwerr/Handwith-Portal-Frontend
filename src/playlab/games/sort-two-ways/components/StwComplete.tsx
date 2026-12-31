"use client";

import { useEffect, useMemo } from "react";
import { GameEnd } from "@shared/components/game/GameEnd";
import { cheerFor } from "@shared/audio/cheers";
import { Mushi } from "@shared/art/Friend";
import { TotWorld } from "@shared/kits/tot-kit/components/TotArt";
import { ThingArt } from "@games/sort-two-ways/components/ThingArt";
import {
  MODULE_IDS,
  moduleById,
  starsFor,
  type ModuleId,
} from "@games/sort-two-ways/constants/boards";

/** "You sorted them two ways!" — said after the cheer. */
const DONE_CLIP = "sort2-done";

/**
 * THE FINISH — the living room behind the report (GameEnd): light pours down,
 * confetti falls with the module's things raining among sparkles, and the
 * teacher cheers. The stars come from how few drops missed.
 */
export function StwComplete({
  module,
  misses,
  onRecord,
}: {
  module: ModuleId;
  misses: number;
  onRecord: (m: ModuleId, stars: number) => void;
}) {
  const set = moduleById(module).sets[1];
  const stars = starsFor(misses);
  const cast = useMemo(
    () =>
      set.things.slice(0, 4).map((t) => (
        <span key={t.id} className="stw-cast">
          <ThingArt thing={t} />
        </span>
      )),
    [set]
  );

  useEffect(() => {
    onRecord(module, stars);
  }, [module, stars, onRecord]);

  return (
    <GameEnd
      world={
        <div className="stw-screen">
          <TotWorld scene="living" />
          <div className="stw-teacher-slot stw-teacher-slot--done">
            <Mushi cheer />
          </div>
        </div>
      }
      cheerId={cheerFor(MODULE_IDS.indexOf(module) * 3 + misses)}
      thenId={DONE_CLIP}
      stars={stars}
      cast={cast}
    />
  );
}
