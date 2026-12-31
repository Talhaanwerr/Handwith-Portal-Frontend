"use client";

import { useEffect, useMemo } from "react";
import { GameEnd } from "@shared/components/game/GameEnd";
import { cheerFor } from "@shared/audio/cheers";
import { Mushi } from "@shared/art/Friend";
import { Picture } from "@shared/art/PictureArt";
import { Backdrop } from "@games/on-off/components/OoArt";
import { SCENES, starsFor } from "@games/on-off/constants/scenes";

/** "You put things on, and took them off!" — said after the cheer. */
const DONE_CLIP = "onoff-done";

/**
 * THE FINISH — the playroom behind the report (GameEnd): light pours down,
 * confetti falls with the things the child moved raining among sparkles, and
 * the teacher jumps. The stars come from how few drags missed.
 */
export function OoComplete({
  misses,
  onRecord,
}: {
  misses: number;
  onRecord: (stars: number) => void;
}) {
  const stars = starsFor(misses);
  const cast = useMemo(
    () =>
      SCENES.map((s) => (
        <span key={s.id} className="jf-cast">
          <Picture id={s.thing} />
        </span>
      )),
    []
  );

  useEffect(() => {
    onRecord(stars);
  }, [stars, onRecord]);

  return (
    <GameEnd
      world={
        <div className="oo-screen">
          <Backdrop id="room" />
          <div className="oo-teacher-slot">
            <Mushi cheer />
          </div>
        </div>
      }
      cheerId={cheerFor(misses)}
      thenId={DONE_CLIP}
      stars={stars}
      cast={cast}
    />
  );
}
